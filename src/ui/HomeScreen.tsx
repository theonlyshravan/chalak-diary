/**
 * Home Screen - S2
 * Main screen with mic button, net today, totals strip, and last spoken line
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { MicButton } from './MicButton';
import { ConfirmSheet } from './ConfirmSheet';
import { parseCommand } from '@/parser';
import { repository, calculateTotals, getTodayLocal } from '@/ledger';
import { getVoiceService, VoiceServiceStatus } from '@/voice/VoiceService';
import type { Entry, ParsedCommand } from '@/types';

interface HomeScreenProps {
  onNavigate: (screen: 'totals' | 'entries' | 'settings' | 'text-input') => void;
  userName: string;
}

export function HomeScreen({ onNavigate, userName }: HomeScreenProps) {
  const [netToday, setNetToday] = useState(0);
  const [earnings, setEarnings] = useState(0);
  const [fuel, setFuel] = useState(0);
  const [tips, setTips] = useState(0);
  const [lastSpoken, setLastSpoken] = useState('');
  const [status, setStatus] = useState<'idle' | 'listening' | 'processing' | 'error'>('idle');
  const [confirmCommand, setConfirmCommand] = useState<ParsedCommand | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [recognitionAttempts, setRecognitionAttempts] = useState(0);
  const [readAloudEnabled, setReadAloudEnabled] = useState(true);
  const [voiceStarted, setVoiceStarted] = useState(false);
  const pendingCorrectionRef = useRef<number | null>(null);

  const voiceService = getVoiceService();

  // Load totals on mount and when entries change
  const loadTotals = useCallback(async () => {
    const entries = await repository.getByDate(getTodayLocal());
    const totals = calculateTotals(entries);
    setNetToday(totals.net);
    setEarnings(totals.earnings);
    setFuel(totals.fuel);
    setTips(totals.tips);
  }, []);

  useEffect(() => {
    loadTotals();
    // Check voice support
    setVoiceSupported(voiceService.isSupported());
    // Load read-aloud preference
    const saved = localStorage.getItem('chalak-read-aloud');
    if (saved !== null) {
      setReadAloudEnabled(saved === 'true');
    }
  }, [loadTotals]);

  // Listen for storage changes (from other tabs or after save)
  useEffect(() => {
    const handleStorage = () => loadTotals();
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [loadTotals]);

  const speak = useCallback(async (text: string) => {
    if (readAloudEnabled) {
      try {
        await voiceService.speak(text, 'hi-IN');
      } catch {
        // Silently fail if speech synthesis fails
      }
    }
  }, [readAloudEnabled]);

  const handleConfirm = useCallback(async (correctionAmount?: number) => {
    if (!confirmCommand || !confirmCommand.entry) return;

    let entryToSave = confirmCommand.entry;
    if (correctionAmount !== undefined) {
      entryToSave = { ...entryToSave, amount: correctionAmount };
      pendingCorrectionRef.current = correctionAmount;
    } else {
      pendingCorrectionRef.current = null;
    }

    try {
      setStatus('processing');
      await repository.add(entryToSave);
      const typeLabels: Record<string, string> = {
        trip: 'Trip',
        fuel: 'Petrol',
        tip: 'Tip',
        cash: 'Cash',
      };
      const label = typeLabels[entryToSave.type] || entryToSave.type;
      const msg = `Save ho gaya, ${entryToSave.amount} ${label}`;
      setLastSpoken(msg);
      await speak(msg);
      loadTotals();
      setIsConfirmOpen(false);
      setConfirmCommand(null);
      setStatus('idle');
      setRecognitionAttempts(0);
    } catch (error) {
      setStatus('error');
      setLastSpoken('Save nahi hua. Phir se try karo.');
    }
  }, [confirmCommand, loadTotals, speak]);

  const handleReject = useCallback(() => {
    setIsConfirmOpen(false);
    setConfirmCommand(null);
    setStatus('idle');
    setRecognitionAttempts(0);
    pendingCorrectionRef.current = null;
  }, []);

  const handleCorrection = useCallback((amount: number) => {
    if (confirmCommand && confirmCommand.entry) {
      const updatedCommand = {
        ...confirmCommand,
        entry: { ...confirmCommand.entry, amount },
        raw_text: `Corrected to ${amount}`,
      };
      setConfirmCommand(updatedCommand);
      pendingCorrectionRef.current = amount;
      const typeLabels: Record<string, string> = {
        trip: 'Trip',
        fuel: 'Petrol',
        tip: 'Tip',
        cash: 'Cash',
      };
      const label = typeLabels[confirmCommand.entry.type] || confirmCommand.entry.type;
      speak(`${label}, ${amount} rupees. Sahi hai?`);
    }
  }, [confirmCommand, speak]);

  const handleVoiceResult = useCallback(
    async (transcript: string, isFinal: boolean) => {
      if (!isFinal) return;

      const command = parseCommand(transcript);

      switch (command.type) {
        case 'entry': {
          if (!command.entry) {
            setStatus('error');
            setLastSpoken('Samajh nahi aaya. Phir se bolo.');
            setRecognitionAttempts((prev) => prev + 1);
            return;
          }
          if (command.entry.amount <= 0) {
            setStatus('error');
            setLastSpoken('Amount zero ya negative nahi ho sakta. Phir se bolo.');
            setRecognitionAttempts((prev) => prev + 1);
            return;
          }
          // Check if type is unclear
          if (!command.entry.type) {
            setStatus('error');
            setLastSpoken('Trip, petrol, tip ya cash?');
            setRecognitionAttempts((prev) => prev + 1);
            return;
          }
          setConfirmCommand(command);
          setIsConfirmOpen(true);
          setStatus('idle');
          break;
        }
        case 'summary': {
          onNavigate('totals');
          break;
        }
        case 'undo': {
          const deleted = await repository.deleteLast();
          if (deleted) {
            const typeLabels: Record<string, string> = {
              trip: 'Trip',
              fuel: 'Petrol',
              tip: 'Tip',
              cash: 'Cash',
            };
            const label = typeLabels[deleted.type] || deleted.type;
            const msg = `Entry hata di, ${deleted.amount} ${label}`;
            setLastSpoken(msg);
            await speak(msg);
          } else {
            const msg = 'Koi entry nahi hai delete karne ke liye.';
            setLastSpoken(msg);
            await speak(msg);
          }
          loadTotals();
          break;
        }
        case 'correction': {
          if (isConfirmOpen && confirmCommand && command.correction_amount) {
            handleCorrection(command.correction_amount);
          }
          break;
        }
        case 'unknown':
        default: {
          setStatus('error');
          setLastSpoken('Samajh nahi aaya. Phir se bolo.');
          setRecognitionAttempts((prev) => prev + 1);
          // After 2 failed attempts, offer text input
          if (recognitionAttempts >= 1) {
            setTimeout(() => {
              setLastSpoken('Likh kar dalo.');
            }, 1000);
          }
          break;
        }
      }
    },
    [isConfirmOpen, confirmCommand, handleCorrection, loadTotals, speak, recognitionAttempts, onNavigate]
  );

  const handleVoiceError = useCallback((error: string) => {
    if (!voiceStarted) return; // Don't show errors before user tries voice
    setStatus('error');
    setLastSpoken(error);
    setRecognitionAttempts((prev) => prev + 1);
  }, [voiceStarted]);

  const handleVoiceEnd = useCallback(() => {
    if (status === 'listening') {
      setStatus('idle');
    }
  }, [status]);

  const startListening = useCallback(async () => {
    if (status !== 'idle') return;

    setVoiceStarted(true);
    setStatus('listening');
    setLastSpoken('Bol rahe ho...');
    setRecognitionAttempts(0);

    try {
      await voiceService.startListening({
        onStart: () => setStatus('listening'),
        onResult: handleVoiceResult,
        onError: handleVoiceError,
        onEnd: handleVoiceEnd,
      });
    } catch {
      setStatus('error');
      setLastSpoken('Mic nahi chal raha. Likh kar dalo.');
      setVoiceSupported(false);
    }
  }, [status, handleVoiceResult, handleVoiceError, handleVoiceEnd]);

  // Net amount color
  const netClass = netToday < 0 ? 'amount-negative' : 'amount-neutral';

  // Totals strip items
  const totalsItems = [
    { label: 'Earnings', value: earnings, class: 'amount-positive' },
    { label: 'Fuel', value: fuel, class: 'amount-negative' },
    { label: 'Tips', value: tips, class: 'amount-positive' },
  ];

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <h1 className="app-title">Chalak Diary</h1>
        <button
          className="icon-btn"
          onClick={() => onNavigate('settings')}
          aria-label="Settings"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </button>
      </header>

      <main className="screen">
        {/* Net Today */}
        <section className="section" style={{ textAlign: 'center', paddingTop: '32px', paddingBottom: '24px' }}>
          <div style={{ fontSize: '16px', lineHeight: '22px', color: 'var(--muted)', marginBottom: '8px' }}>
            Aaj ka net
          </div>
          <div className={`tabular-nums ${netClass}`} style={{
            fontSize: '56px',
            fontWeight: 700,
            lineHeight: '60px',
          }}>
            {netToday >= 0 ? `+${netToday}` : netToday}
          </div>
        </section>

        {/* Totals Strip */}
        <section className="section">
          <div className="totals-strip">
            {totalsItems.map((item) => (
              <div key={item.label} className="total-item" style={{ borderRight: item.label !== 'Tips' ? '1px solid var(--line)' : 'none', paddingRight: item.label !== 'Tips' ? '16px' : 0 }}>
                <div className="total-label">{item.label}</div>
                <div className={`total-value tabular-nums ${item.class}`}>
                  {item.value >= 0 && item.label !== 'Fuel' ? `+${item.value}` : item.value}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Last spoken line */}
        <div className="last-spoken" aria-live="polite" aria-atomic="true">
          {lastSpoken || (userName ? `Namaste ${userName}! Mic dabao aur bolo.` : 'Mic dabao aur bolo: Airport se 340')}
        </div>

        {/* Mic Button */}
        <div style={{ display: 'flex', justifyContent: 'center', flex: 1, alignItems: 'flex-end', paddingBottom: '32px' }}>
          <MicButton
            onPress={startListening}
            status={status}
            disabled={!voiceSupported || status !== 'idle'}
          />
        </div>

        {/* Text fallback link */}
        <button
          className="text-fallback"
          onClick={() => onNavigate('text-input')}
          disabled={!voiceSupported}
        >
          {voiceSupported ? 'Likh kar dalo' : 'Voice nahi chal raha. Likh kar dalo'}
        </button>

        {/* Status indicator */}
        {status === 'error' && (
          <div className="status-line status-error" role="alert" aria-live="assertive">
            {lastSpoken}
          </div>
        )}

        {status === 'listening' && (
          <div className="status-line status-info" role="status" aria-live="polite">
            Sun raha hoon...
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="bottom-nav" role="navigation" aria-label="Main navigation">
        <button
          className="nav-btn active"
          onClick={() => {}}
          aria-current="page"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          Home
        </button>
        <button
          className="nav-btn"
          onClick={() => onNavigate('totals')}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
          </svg>
          Totals
        </button>
        <button
          className="nav-btn"
          onClick={() => onNavigate('entries')}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
          Entries
        </button>
      </nav>

      {/* Confirm Sheet */}
      {isConfirmOpen && confirmCommand && (
        <ConfirmSheet
          command={confirmCommand}
          onConfirm={handleConfirm}
          onReject={handleReject}
          onCorrection={handleCorrection}
          isProcessing={status === 'processing'}
          readAloud={speak}
        />
      )}
    </div>
  );
}