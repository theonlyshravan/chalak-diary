import { useState, useRef, useEffect } from 'react';

interface TextInputScreenProps {
  onSubmit: (text: string) => void;
  onBack: () => void;
  onTotalsClick: () => void;
  onSettingsClick: () => void;
  placeholder?: string;
  error?: string;
}

export function TextInputScreen({
  onSubmit,
  onBack,
  onTotalsClick,
  onSettingsClick,
  placeholder = 'Jaise: "Airport se Koramangala, 340" ya "aaj ka hisaab"',
  error,
}: TextInputScreenProps) {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed) {
      onSubmit(trimmed);
      setText('');
    }
  };

  return (
    <div className="text-input-screen screen" role="main">
      <header className="totals-header">
        <button
          className="home-settings-btn"
          onClick={onBack}
          aria-label="Back"
          type="button"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </button>
        <h1 className="totals-title">Likh kar dalo</h1>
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

      <form onSubmit={handleSubmit} style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '0 16px' }}>
        <textarea
          ref={textareaRef}
          className="text-input-field"
          placeholder={placeholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          aria-label="Type your entry here"
          aria-describedby={error ? 'text-input-error' : undefined}
        />
        {error && (
          <p id="text-input-error" className="text-input-hint" style={{ color: 'var(--spend)' }}>
            {error}
          </p>
        )}
        <p className="text-input-hint">
          Commands: trip, fuel, tip, cash, aaj ka hisaab, is hafte ka hisaab, is mahine ka hisaab, last entry hatao
        </p>
        <button
          type="submit"
          className="btn btn-primary text-input-submit"
          style={{ width: '100%' }}
        >
          Bhejo
        </button>
      </form>

      <nav className="bottom-bar" aria-label="Main navigation">
        <button
          className="bottom-bar-item"
          onClick={onBack}
          type="button"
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
          className="bottom-bar-item active"
          onClick={() => {}}
          type="button"
          aria-current="page"
          aria-label="Text input"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 6h16M4 12h16M4 18h10" />
          </svg>
          Text
        </button>
      </nav>
    </div>
  );
}