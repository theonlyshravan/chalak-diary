interface SettingsScreenProps {
  language: 'hindi' | 'english' | 'odia' | 'telugu' | 'hinglish';
  onLanguageChange: (lang: 'hindi' | 'english' | 'odia' | 'telugu' | 'hinglish') => void;
  readAloud: boolean;
  onReadAloudChange: (enabled: boolean) => void;
  onClearData: () => void;
  onClearDataConfirm: () => void;
  clearConfirmStage: 0 | 1 | 2;
  onBack: () => void;
  onTotalsClick: () => void;
  onEntriesClick: () => void;
}

const languageOptions = [
  { value: 'hindi' as const, label: 'Hindi' },
  { value: 'english' as const, label: 'English' },
  { value: 'odia' as const, label: 'Odia' },
  { value: 'telugu' as const, label: 'Telugu' },
  { value: 'hinglish' as const, label: 'Hinglish' },
];

export function SettingsScreen({
  language,
  onLanguageChange,
  readAloud,
  onReadAloudChange,
  onClearData,
  onClearDataConfirm,
  clearConfirmStage,
  onBack,
  onTotalsClick,
  onEntriesClick,
}: SettingsScreenProps) {
  return (
    <div className="settings-screen screen" role="main">
      <header className="settings-header">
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
        <h1 className="settings-title">Settings</h1>
        <div style={{ width: '48px' }} />
      </header>

      <div className="settings-content">
        <section className="settings-section" aria-labelledby="language-heading">
          <h2 id="language-heading" className="settings-section-title">Language</h2>
          <div className="settings-item">
            <label htmlFor="language-select" className="settings-item-label">Bhasha</label>
            <select
              id="language-select"
              className="select settings-item-control"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as typeof language)}
            >
              {languageOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </section>

        <section className="settings-section" aria-labelledby="readaloud-heading">
          <h2 id="readaloud-heading" className="settings-section-title">Read Aloud</h2>
          <div className="settings-item">
            <span className="settings-item-label">Bol kar sunayein</span>
            <button
              className="toggle"
              role="switch"
              aria-checked={readAloud}
              onClick={() => onReadAloudChange(!readAloud)}
              aria-label={readAloud ? 'Read aloud is on, tap to turn off' : 'Read aloud is off, tap to turn on'}
            />
          </div>
        </section>

        <section className="settings-section settings-danger-zone" aria-labelledby="danger-heading">
          <h2 id="danger-heading" className="settings-danger-title">Danger Zone</h2>
          <div className="settings-danger-item">
            <span className="settings-danger-label">Clear all data</span>
            {clearConfirmStage === 0 && (
              <button
                className="btn btn-danger settings-danger-btn"
                onClick={onClearData}
                type="button"
              >
                Clear
              </button>
            )}
            {clearConfirmStage === 1 && (
              <div className="confirm-sheet-actions" style={{ gap: '8px' }}>
                <button
                  className="btn btn-secondary"
                  onClick={onClearData}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="btn btn-danger"
                  onClick={onClearDataConfirm}
                  type="button"
                >
                  Yes, delete all
                </button>
              </div>
            )}
            {clearConfirmStage === 2 && (
              <div className="confirm-sheet-actions" style={{ gap: '8px' }}>
                <button
                  className="btn btn-secondary"
                  onClick={onClearData}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="btn btn-danger"
                  onClick={onClearDataConfirm}
                  type="button"
                >
                  FINAL: Delete everything
                </button>
              </div>
            )}
          </div>
        </section>

        <div style={{ padding: '16px', color: 'var(--muted)', fontSize: '14px', textAlign: 'center' }}>
          Chalak Diary v0.1
        </div>
      </div>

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
    </div>
  );
}