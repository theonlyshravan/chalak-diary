import { useEffect, useRef, useState } from 'react';
import { MicButton } from './MicButton';
import { ConfirmSheet } from './ConfirmSheet';
import { StatusLine } from './StatusLine';
import type { EntryType } from '../ledger/types';

interface HomeScreenProps {
  netToday: number;
  totalsStrip: {
    earnings: number;
    fuel: number;
    tips: number;
  };
  lastSpokenLine: string;
  onMicPress: () => void;
  onTextFallback: () => void;
  onTotalsClick: () => void;
  onEntriesClick: () => void;
  onSettingsClick: () => void;
  // Confirm sheet
  confirmSheet: {
    isOpen: boolean;
    entry: { type: EntryType; amount: number; note?: string } | null;
    readbackText: string;
    isUpdating: boolean;
    onConfirm: () => void;
    onReject: () => void;
  };
  // Status line
  statusLine: {
    message: string;
    type: 'success' | 'error' | 'info';
    visible: boolean;
    onHidden: () => void;
  };
  micState: 'idle' | 'listening' | 'processing' | 'disabled';
  hasName: boolean;
  onNameSubmit: (name: string) => void;
}

export function HomeScreen({
  netToday,
  totalsStrip,
  lastSpokenLine,
  onMicPress,
  onTextFallback,
  onTotalsClick,
  onEntriesClick,
  onSettingsClick,
  confirmSheet,
  statusLine,
  micState,
  hasName,
  onNameSubmit,
}: HomeScreenProps) {
  const [name, setName] = useState('');
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed) {
      onNameSubmit(trimmed);
    }
  };

  if (!hasName) {
    return (
      <div className="name-screen" role="main">
        <h1 className="name-screen-title">Chalak Diary</h1>
        <p className="name-screen-subtitle">
          Aapka naam kya hai? Sirf pehla naam likhein.
        </p>
        <form onSubmit={handleNameSubmit} className="name-form">
          <input
            ref={nameInputRef}
            type="text"
            className="input name-input"
            placeholder="Naam"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
            autoComplete="off"
            autoFocus
          />
          <button
            type="submit"
            className="btn btn-primary name-submit"
          >
            Shuru karein
          </button>
        </form>
      </div>
    );
  }

  const netClass = netToday < 0 ? 'negative' : '';
  const earningsClass = totalsStrip.earnings >= 0 ? 'earn' : '';
  const fuelClass = totalsStrip.fuel >= 0 ? 'spend' : '';
  const tipsClass = totalsStrip.tips >= 0 ? 'earn' : '';

  return (
    <div className="home-screen screen" role="main">
      <header className="home-header">
        <h1 className="home-title">Chalak Diary</h1>
        <button
          className="home-settings-btn"
          onClick={onSettingsClick}
          aria-label="Settings"
          type="button"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </button>
      </header>

      <div className="home-net">
        <div className="home-net-label">Aaj ka net</div>
        <div className={`home-net-amount tabular-nums ${netClass}`}>
          {netToday >= 0 ? '+' : ''}{netToday} ₹
        </div>
      </div>

      <div className="totals-strip" role="region" aria-label="Aaj ke totals">
        <div className="totals-strip-item" onClick={onTotalsClick} style={{ cursor: 'pointer' }}>
          <div className="totals-strip-label">Earnings</div>
          <div className={`totals-strip-amount tabular-nums ${earningsClass}`}>
            +{totalsStrip.earnings} ₹
          </div>
        </div>
        <div className="divider" style={{ height: '40px', alignSelf: 'center' }} />
        <div className="totals-strip-item" onClick={onTotalsClick} style={{ cursor: 'pointer' }}>
          <div className="totals-strip-label">Fuel</div>
          <div className={`totals-strip-amount tabular-nums ${fuelClass}`}>
            -{totalsStrip.fuel} ₹
          </div>
        </div>
        <div className="divider" style={{ height: '40px', alignSelf: 'center' }} />
        <div className="totals-strip-item" onClick={onTotalsClick} style={{ cursor: 'pointer' }}>
          <div className="totals-strip-label">Tips</div>
          <div className={`totals-strip-amount tabular-nums ${tipsClass}`}>
            +{totalsStrip.tips} ₹
          </div>
        </div>
      </div>

      {lastSpokenLine && (
        <div className="home-last-spoken" aria-live="polite">
          {lastSpokenLine}
        </div>
      )}

      <div className="home-mic-area">
        <MicButton
          state={micState}
          onClick={onMicPress}
          disabled={micState !== 'idle'}
          aria-label={micState === 'listening' ? 'Sun raha hoon' : micState === 'processing' ? 'Samajh rahe hain' : 'Bolo'}
        />
        <span className="home-mic-label">
          {micState === 'listening' ? 'Bol rahe ho...' : micState === 'processing' ? 'Samajh rahe hain...' : 'Mic dabao aur bolo'}
        </span>
        <a
          href="#"
          className="home-text-link"
          onClick={(e) => { e.preventDefault(); onTextFallback(); }}
        >
          Likh kar dalo
        </a>
      </div>

      <nav className="bottom-bar" aria-label="Main navigation">
        <button
          className="bottom-bar-item active"
          onClick={onTotalsClick}
          type="button"
          aria-current="page"
          aria-label="Home"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          Home
        </button>
        <button
          className="bottom-bar-item"
          onClick={onTotalsClick}
          type="button"
          aria-label="Totals"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
          </svg>
          Totals
        </button>
        <button
          className="bottom-bar-item"
          onClick={onEntriesClick}
          type="button"
          aria-label="Entries"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
          Entries
        </button>
      </nav>

      <ConfirmSheet
        isOpen={confirmSheet.isOpen}
        onConfirm={confirmSheet.onConfirm}
        onReject={confirmSheet.onReject}
        entry={confirmSheet.entry}
        readbackText={confirmSheet.readbackText}
        isUpdating={confirmSheet.isUpdating}
      />

      <StatusLine
        message={statusLine.message}
        type={statusLine.type}
        visible={statusLine.visible}
        onHidden={statusLine.onHidden}
      />
    </div>
  );
}