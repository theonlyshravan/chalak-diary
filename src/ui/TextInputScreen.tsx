/**
 * Text Input Screen - S6
 * Fallback for when voice isn't supported or fails
 */

import { useState, useCallback, useEffect } from 'react';
import { parseCommand, detectEntryType, parseNumberWords } from '@/parser';
import { repository, getTodayLocal } from '@/ledger';
import { getVoiceService } from '@/voice/VoiceService';
import type { ParsedCommand } from '@/types';

interface TextInputScreenProps {
  onNavigate: (screen: 'home' | 'totals' | 'entries' | 'settings') => void;
  initialText?: string;
}

export function TextInputScreen({ onNavigate, initialText = '' }: TextInputScreenProps) {
  const [text, setText] = useState(initialText);
  const [status, setStatus] = useState<'idle' | 'processing' | 'error' | 'success'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [confirmCommand, setConfirmCommand] = useState<ParsedCommand | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [readAloudEnabled, setReadAloudEnabled] = useState(true);
  const voiceService = getVoiceService();

  useEffect(() => {
    const saved = localStorage.getItem('chalak-read-aloud');
    if (saved !== null) {
      setReadAloudEnabled(saved === 'true');
    }
  }, []);

  const speak = async (text: string) => {
    if (readAloudEnabled) {
      try {
        await voiceService.speak(text, 'hi-IN');
      } catch {
        // Silently fail
      }
    }
  };

  const handleSubmit = useCallback(async () => {
    if (!text.trim()) {
      setStatus('error');
      setStatusMessage('Kuch likho. Jaise: trip 340');
      return;
    }

    const command = parseCommand(text);

    switch (command.type) {
      case 'entry': {
        if (!command.entry) {
          setStatus('error');
          setStatusMessage('Samajh nahi aaya. Phir se likho.');
          return;
        }
        if (command.entry.amount <= 0) {
          setStatus('error');
          setStatusMessage('Amount zero ya negative nahi ho sakta.');
          return;
        }
        if (!command.entry.type) {
          setStatus('error');
          setStatusMessage('Trip, petrol, tip ya cash?');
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
          setStatus('success');
          setStatusMessage(msg);
          await speak(msg);
        } else {
          setStatus('error');
          setStatusMessage('Koi entry nahi hai delete karne ke liye.');
        }
        setTimeout(() => setStatus('idle'), 3000);
        break;
      }
      case 'correction': {
        setStatus('error');
        setStatusMessage('Correction sirf voice confirm card pe kaam karta hai.');
        break;
      }
      default: {
        setStatus('error');
        setStatusMessage('Samajh nahi aaya. Jaise likho: trip 340, petrol 200, tip 50, cash 100');
        break;
      }
    }
  }, [text, onNavigate, speak]);

  const handleConfirm = useCallback(async () => {
    if (!confirmCommand || !confirmCommand.entry) return;

    try {
      setStatus('processing');
      await repository.add(confirmCommand.entry);
      const typeLabels: Record<string, string> = {
        trip: 'Trip',
        fuel: 'Petrol',
        tip: 'Tip',
        cash: 'Cash',
      };
      const label = typeLabels[confirmCommand.entry.type] || confirmCommand.entry.type;
      const msg = `Save ho gaya, ${confirmCommand.entry.amount} ${label}`;
      setStatus('success');
      setStatusMessage(msg);
      await speak(msg);
      setText('');
      setIsConfirmOpen(false);
      setConfirmCommand(null);
      setTimeout(() => setStatus('idle'), 3000);
    } catch {
      setStatus('error');
      setStatusMessage('Save nahi hua. Phir se try karo.');
    }
  }, [confirmCommand, speak]);

  const handleReject = useCallback(() => {
    setIsConfirmOpen(false);
    setConfirmCommand(null);
  }, []);

  const handleCorrection = useCallback((amount: number) => {
    if (confirmCommand && confirmCommand.entry) {
      const updatedCommand = {
        ...confirmCommand,
        entry: { ...confirmCommand.entry, amount },
        raw_text: `Corrected to ${amount}`,
      };
      setConfirmCommand(updatedCommand);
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

  // Example phrases
  const examples = [
    'trip 340',
    'petrol 200',
    'tip 50',
    'cash 120',
    'airport se koramangala trip 340',
    'aaj ka hisaab',
  ];

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <h1 className="app-title">Likh kar dalo</h1>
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

      <main className="screen" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Example hints */}
        <div className="text-input-example" style={{ marginBottom: '16px', padding: '0 8px' }}>
          Jaise: {examples.slice(0, 3).join(', ')}, {examples[4]}, {examples[5]}
        </div>

        {/* Text Input */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <textarea
            className="input"
            style={{
              minHeight: '120px',
              resize: 'vertical',
              fontSize: '20px',
              lineHeight: '28px',
              fontFamily: 'inherit',
              color: 'var(--ink)',
              backgroundColor: 'var(--paper)',
              border: '2px solid var(--line)',
            }}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (status === 'error') setStatus('idle');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="Yahan likho... jaise: airport se koramangala trip 340"
            aria-label="Entry text input"
          />

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
            <button
              className="btn btn-secondary"
              onClick={() => { setText(''); setStatus('idle'); }}
              style={{ flex: 1, height: '56px' }}
            >
              Clear
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={status === 'processing' || !text.trim()}
              style={{ flex: 1, height: '56px' }}
            >
              {status === 'processing' ? 'Save kar rahe hain...' : 'Save karo'}
            </button>
          </div>
        </div>

        {/* Status message */}
        {(status === 'error' || status === 'success') && (
          <div
            className={`status-line ${status === 'error' ? 'status-error' : 'status-success'}`}
            role="alert"
            aria-live="assertive"
            style={{ marginTop: '16px' }}
          >
            {statusMessage}
          </div>
        )}

        {/* Back to voice link */}
        {voiceService.isSupported() && (
          <button
            className="text-fallback"
            onClick={() => onNavigate('home')}
            style={{ marginTop: '16px' }}
          >
            Wapas voice pe jao
          </button>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="bottom-nav" role="navigation" aria-label="Main navigation">
        <button
          className="nav-btn"
          onClick={() => onNavigate('home')}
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
      {isConfirmOpen && confirmCommand && confirmCommand.entry && (
        <>
          <div className="confirm-sheet-overlay" onClick={handleReject} aria-hidden="true" />
          <div
            className="confirm-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-live="polite"
          >
          <div className="sr-only" id="confirm-title">
            {confirmCommand.entry.type} {confirmCommand.entry.amount} rupees
          </div>

          <div style={{ textAlign: 'center', marginBottom: '16px' }}>
            <div className="tabular-nums" style={{
              fontSize: '40px',
              fontWeight: 700,
              lineHeight: '44px',
              color: confirmCommand.entry.type === 'fuel' ? 'var(--spend)' : 'var(--earn)',
            }}>
              {confirmCommand.entry.amount}
            </div>
            <div style={{
              fontSize: '22px',
              fontWeight: 600,
              lineHeight: '28px',
              color: 'var(--ink)',
              marginTop: '4px',
              textTransform: 'capitalize',
            }}>
              {confirmCommand.entry.type}
            </div>
            {confirmCommand.entry.note && (
              <div style={{
                fontSize: '16px',
                lineHeight: '22px',
                color: 'var(--muted)',
                marginTop: '4px',
                maxWidth: '280px',
                marginLeft: 'auto',
                marginRight: 'auto',
              }}>
                {confirmCommand.entry.note}
              </div>
            )}
          </div>

          <div
            style={{
              fontSize: '18px',
              lineHeight: '26px',
              color: 'var(--ink)',
              marginBottom: '24px',
              padding: '0 8px',
            }}
            aria-live="polite"
          >
            {confirmCommand.entry.type}, {confirmCommand.entry.amount} rupees{confirmCommand.entry.note ? `, ${confirmCommand.entry.note}` : ''}. Sahi hai?
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              className="btn btn-secondary"
              onClick={handleReject}
              disabled={status === 'processing'}
              style={{ flex: 1, height: '56px' }}
            >
              Nahi
            </button>
            <button
              className="btn btn-primary"
              onClick={handleConfirm}
              disabled={status === 'processing'}
              style={{ flex: 1, height: '56px' }}
            >
              Haan, save karo
            </button>
          </div>
        </div>
        </>
      )}
    </div>
  );
}