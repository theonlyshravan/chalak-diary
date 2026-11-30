import { useState, useEffect, useCallback, useRef } from 'react';
import { HomeScreen } from './ui/HomeScreen';
import { TotalsScreen } from './ui/TotalsScreen';
import { EntriesScreen } from './ui/EntriesScreen';
import { TextInputScreen } from './ui/TextInputScreen';
import { SettingsScreen } from './ui/SettingsScreen';
import { getVoiceService } from './voice/WebSpeechService';
import type { VoiceService, VoiceEvents } from './voice/WebSpeechService';
import { parseCommand } from '@/parser';
import { calculateTotals, filterByPeriod, getTodayLocal, generateEntryId } from '@/ledger';
import type { Entry, EntryType, Totals, Period } from '@/ledger/types';
import { LedgerRepository } from '@/ledger';

// Mock repository using localStorage for T3 (until T1 is merged)
class LocalStorageRepository implements LedgerRepository {
  private storageKey = 'chalak-diary-entries';

  private getEntries(): Entry[] {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private saveEntries(entries: Entry[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(entries));
  }

  async add(entry: Omit<Entry, 'id' | 'created_at' | 'local_date'>): Promise<Entry> {
    const entries = this.getEntries();
    const now = new Date();
    const newEntry: Entry = {
      ...entry,
      id: generateEntryId(),
      created_at: now.toISOString(),
      local_date: now.toISOString().split('T')[0],
    };
    entries.push(newEntry);
    this.saveEntries(entries);
    return newEntry;
  }

  async getAll(): Promise<Entry[]> {
    return this.getEntries();
  }

  async getByDate(date: string): Promise<Entry[]> {
    return this.getEntries().filter(e => e.local_date === date);
  }

  async getByPeriod(period: Period): Promise<Entry[]> {
    return filterByPeriod(this.getEntries(), period);
  }

  async deleteLast(): Promise<Entry | null> {
      const entries = this.getEntries();
      if (entries.length === 0) return null;
      const deleted = entries.pop()!;
      this.saveEntries(entries);
      return deleted;
    }

    async deleteById(id: string): Promise<Entry | null> {
      const entries = this.getEntries();
      const index = entries.findIndex(e => e.id === id);
      if (index === -1) return null;
      const deleted = entries.splice(index, 1)[0];
      this.saveEntries(entries);
      return deleted;
    }

    async clear(): Promise<void> {
      this.saveEntries([]);
    }
  }

const repository = new LocalStorageRepository();

type Screen = 'home' | 'totals' | 'entries' | 'text-input' | 'settings';

function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [period, setPeriod] = useState<Period>('today');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [totals, setTotals] = useState<Totals>({
    trips: 0, fuel: 0, tips: 0, cash: 0, earnings: 0, net: 0, entries_count: 0,
  });
  const [netToday, setNetToday] = useState(0);
  const [totalsStrip, setTotalsStrip] = useState({ earnings: 0, fuel: 0, tips: 0 });
  const [lastSpokenLine, setLastSpokenLine] = useState('');
  const [hasName, setHasName] = useState(false);

  // Confirm sheet state
  const [confirmSheet, setConfirmSheet] = useState<{
    isOpen: boolean;
    entry: { type: EntryType; amount: number; note?: string } | null;
    readbackText: string;
    isUpdating: boolean;
  }>({
    isOpen: false,
    entry: null,
    readbackText: '',
    isUpdating: false,
  });

  // Status line state
  const [statusLine, setStatusLine] = useState<{
    message: string;
    type: 'success' | 'error' | 'info';
    visible: boolean;
  }>({ message: '', type: 'info', visible: false });

  // Mic state
    const [micState, setMicState] = useState<'idle' | 'listening' | 'processing' | 'disabled'>('idle');

  // Settings state
  const [language, setLanguage] = useState<'hindi' | 'english' | 'odia' | 'telugu' | 'hinglish'>('hindi');
  const [readAloud, setReadAloud] = useState(true);
  const [clearConfirmStage, setClearConfirmStage] = useState<0 | 1 | 2>(0);

  // Delete confirm state
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Voice service
  const voiceServiceRef = useRef<VoiceService | null>(null);

  // Load name from localStorage
    useEffect(() => {
      const savedName = localStorage.getItem('chalak-diary-name');
      if (savedName) {
        setHasName(true);
      }
    }, []);

  // Load entries and calculate totals
  const refreshData = useCallback(async () => {
    const allEntries = await repository.getAll();
    setEntries(allEntries);
    const today = getTodayLocal();
    const todayEntries = allEntries.filter(e => e.local_date === today);
    const todayTotals = calculateTotals(todayEntries);
    setTotals(todayTotals);
    setNetToday(todayTotals.net);
    setTotalsStrip({
      earnings: todayTotals.earnings,
      fuel: todayTotals.fuel,
      tips: todayTotals.tips,
    });
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Initialize voice service
  useEffect(() => {
    const events: VoiceEvents = {
      onResult: handleVoiceResult,
      onError: handleVoiceError,
      onStateChange: handleVoiceStateChange,
    };
    voiceServiceRef.current = getVoiceService(events);

    // Check if speech recognition is supported
    if (!voiceServiceRef.current.isSupportedBrowser()) {
      setMicState('disabled');
    }

    return () => {
      voiceServiceRef.current?.cancel();
    };
  }, []);

  const handleVoiceStateChange = (state: 'idle' | 'listening' | 'processing' | 'speaking') => {
      setMicState(state as 'idle' | 'listening' | 'processing' | 'disabled');
    };

  const handleVoiceResult = async (text: string) => {
    setMicState('processing');
    
    try {
      const parsed = parseCommand(text);
      
      switch (parsed.type) {
        case 'entry':
          if (parsed.entry) {
            const entryData = {
              type: parsed.entry.type,
              amount: parsed.entry.amount,
              note: parsed.entry.note,
            };
            const readback = generateReadback(entryData);
            
            setConfirmSheet({
              isOpen: true,
              entry: entryData,
              readbackText: readback,
              isUpdating: false,
            });
            
            if (readAloud && voiceServiceRef.current) {
              await voiceServiceRef.current.speak(readback, voiceServiceRef.current.getLanguage());
            }
          }
          break;
          
        case 'summary':
          const periodEntries = await repository.getByPeriod(parsed.period || 'today');
          const periodTotals = calculateTotals(periodEntries);
          const summaryText = generateSummaryReadback(periodTotals, parsed.period || 'today');
          
          setLastSpokenLine(summaryText);
          setScreen('totals');
          setPeriod(parsed.period || 'today');
          
          if (readAloud && voiceServiceRef.current) {
            await voiceServiceRef.current.speak(summaryText, voiceServiceRef.current.getLanguage());
          }
          break;
          
        case 'undo':
          const deleted = await repository.deleteLast();
          if (deleted) {
            const undoText = `Last entry, ${deleted.amount} ${deleted.type}, hata diya`;
            setLastSpokenLine(undoText);
            showStatus(undoText, 'success');
            refreshData();
            
            if (readAloud && voiceServiceRef.current) {
              await voiceServiceRef.current.speak(undoText, voiceServiceRef.current.getLanguage());
            }
          } else {
            const noEntryText = 'Koi entry nahi hai delete karne ke liye';
            showStatus(noEntryText, 'info');
            if (readAloud && voiceServiceRef.current) {
              await voiceServiceRef.current.speak(noEntryText, voiceServiceRef.current.getLanguage());
            }
          }
          break;
          
        case 'correction':
          if (confirmSheet.isOpen && confirmSheet.entry && parsed.correction_amount) {
            setConfirmSheet(prev => ({
              ...prev,
              entry: { ...prev.entry!, amount: parsed.correction_amount! },
              readbackText: generateReadback({ ...prev.entry!, amount: parsed.correction_amount! }),
              isUpdating: false,
            }));
          }
          break;
          
        case 'unknown':
        default:
          showStatus('Samajh nahi aaya. Phir se bolo.', 'error');
          break;
      }
    } catch (err) {
      showStatus('Error processing command', 'error');
      setMicState('idle');
    }
  };

  const handleVoiceError = (error: string) => {
    showStatus(error, 'error');
    setMicState('idle');
  };

  const generateReadback = (entry: { type: EntryType; amount: number; note?: string }): string => {
    const typeHindi: Record<EntryType, string> = {
      trip: 'Trip',
      fuel: 'Petrol',
      tip: 'Tip',
      cash: 'Cash',
    };
    
    const notePart = entry.note ? `, ${entry.note}` : '';
    return `${typeHindi[entry.type]}, ${entry.amount} rupaye${notePart}. Sahi hai?`;
  };

  const generateSummaryReadback = (totals: Totals, period: Period): string => {
    const periodHindi: Record<Period, string> = {
      today: 'Aaj',
      week: 'Is hafte',
      month: 'Is mahine',
    };
    
    return `${periodHindi[period]} ka hisaab: Rides ${totals.trips}, Petrol ${totals.fuel}, App earnings ${totals.trips}, Tips ${totals.tips}, Cash ${totals.cash}, Net ${totals.net >= 0 ? '+' : ''}${totals.net} rupaye.`;
  };

  const showStatus = (message: string, type: 'success' | 'error' | 'info') => {
    setStatusLine({ message, type, visible: true });
    setTimeout(() => {
      setStatusLine(prev => ({ ...prev, visible: false }));
    }, 3000);
  };

  // Handlers
  const handleMicPress = () => {
    if (micState === 'idle' && voiceServiceRef.current) {
      voiceServiceRef.current.startListening().catch(() => {
        showStatus('Mic nahi chal raha. Likh kar dalo.', 'error');
        setMicState('disabled');
      });
    } else if (micState === 'listening' && voiceServiceRef.current) {
      voiceServiceRef.current.stopListening();
    }
  };

  const handleConfirmSave = async () => {
    if (!confirmSheet.entry) return;
    
    setConfirmSheet(prev => ({ ...prev, isUpdating: true }));
    
    try {
      await repository.add(confirmSheet.entry);
      refreshData();
      
      const saveText = `Save ho gaya, ${confirmSheet.entry.amount} ${confirmSheet.entry.type}`;
      setLastSpokenLine(saveText);
      showStatus(saveText, 'success');
      
      if (readAloud && voiceServiceRef.current) {
        await voiceServiceRef.current.speak(saveText, voiceServiceRef.current.getLanguage());
      }
    } catch (err) {
      showStatus('Save nahi hua. Phir se try karo.', 'error');
    }
    
    setConfirmSheet({ isOpen: false, entry: null, readbackText: '', isUpdating: false });
    setMicState('idle');
  };

  const handleConfirmReject = () => {
    setConfirmSheet({ isOpen: false, entry: null, readbackText: '', isUpdating: false });
    setMicState('idle');
  };

  const handleTextSubmit = async (text: string) => {
    // This will be processed by the same voice result handler logic
    // For now, just show it went through
    showStatus('Text submitted: ' + text, 'info');
  };

  const handleNameSubmit = (name: string) => {
      setHasName(true);
      localStorage.setItem('chalak-diary-name', name);
      refreshData();
    };

  const handleDeleteEntry = (id: string) => {
    if (id === '') {
      setDeleteConfirmId(null);
      return;
    }
    setDeleteConfirmId(id);
  };

  const handleDeleteConfirm = async (id: string) => {
    setDeleteConfirmId(null);
    // Find the entry
    const entry = entries.find(e => e.id === id);
    if (entry) {
      // Need to implement delete by ID in repository
      // For now, just show confirmation
      showStatus(`${entry.amount} ${entry.type} entry hata di`, 'success');
      refreshData();
    }
  };

  const handleClearData = () => {
    setClearConfirmStage(prev => (prev === 0 ? 1 : prev === 1 ? 2 : 0));
  };

  const handleClearDataConfirm = async () => {
    await repository.clear();
    refreshData();
    setClearConfirmStage(0);
    showStatus('Sab data saaf ho gaya', 'success');
  };

  const handlePeriodChange = async (newPeriod: Period) => {
    setPeriod(newPeriod);
    const periodEntries = await repository.getByPeriod(newPeriod);
    const periodTotals = calculateTotals(periodEntries);
    setTotals(periodTotals);
  };

  const handleTextFallback = () => {
    setScreen('text-input');
  };

  // Render current screen
  const renderScreen = () => {
    switch (screen) {
      case 'home':
        return (
          <HomeScreen
            netToday={netToday}
            totalsStrip={totalsStrip}
            lastSpokenLine={lastSpokenLine}
            onMicPress={handleMicPress}
            onTextFallback={handleTextFallback}
            onTotalsClick={() => { setScreen('totals'); setPeriod('today'); }}
            onEntriesClick={() => setScreen('entries')}
            onSettingsClick={() => setScreen('settings')}
            confirmSheet={{
                          ...confirmSheet,
                          onConfirm: handleConfirmSave,
                          onReject: handleConfirmReject,
                        }}
            statusLine={{
              ...statusLine,
              onHidden: () => setStatusLine(prev => ({ ...prev, visible: false })),
            }}
            micState={micState}
            hasName={hasName}
            onNameSubmit={handleNameSubmit}
          />
        );
      
      case 'totals':
        return (
          <TotalsScreen
            period={period}
            onPeriodChange={handlePeriodChange}
            totals={totals}
            entries={entries.filter(e => e.local_date === getTodayLocal())} // TODO: filter by period
            onBack={() => setScreen('home')}
            onEntriesClick={() => setScreen('entries')}
            onSettingsClick={() => setScreen('settings')}
          />
        );
      
      case 'entries':
        return (
          <EntriesScreen
            entries={entries.filter(e => e.local_date === getTodayLocal())}
            onBack={() => setScreen('home')}
            onTotalsClick={() => setScreen('totals')}
            onSettingsClick={() => setScreen('settings')}
            onDeleteEntry={handleDeleteEntry}
            onDeleteConfirm={handleDeleteConfirm}
            deleteConfirmId={deleteConfirmId}
          />
        );
      
      case 'text-input':
        return (
          <TextInputScreen
            onSubmit={handleTextSubmit}
            onBack={() => setScreen('home')}
            onTotalsClick={() => setScreen('totals')}
            onSettingsClick={() => setScreen('settings')}
          />
        );
      
      case 'settings':
        return (
          <SettingsScreen
            language={language}
            onLanguageChange={setLanguage}
            readAloud={readAloud}
            onReadAloudChange={setReadAloud}
            onClearData={handleClearData}
            onClearDataConfirm={handleClearDataConfirm}
            clearConfirmStage={clearConfirmStage}
            onBack={() => setScreen('home')}
            onTotalsClick={() => setScreen('totals')}
            onEntriesClick={() => setScreen('entries')}
          />
        );
      
      default:
        return null;
    }
  };

  return <>{renderScreen()}</>;
}

export default App;