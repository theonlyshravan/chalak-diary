import type { Entry, EntryType } from '../ledger/types';

interface EntriesScreenProps {
  entries: Entry[];
  onBack: () => void;
  onTotalsClick: () => void;
  onSettingsClick: () => void;
  onDeleteEntry: (id: string) => void;
  onDeleteConfirm: (id: string) => void;
  deleteConfirmId: string | null;
}

export function EntriesScreen({
  entries,
  onBack,
  onTotalsClick,
  onSettingsClick,
  onDeleteEntry,
  onDeleteConfirm,
  deleteConfirmId,
}: EntriesScreenProps) {
  const hasEntries = entries.length > 0;

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('hi-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getEntryTypeClass = (type: EntryType) => {
    switch (type) {
      case 'fuel': return 'spend';
      case 'trip':
      case 'tip':
      case 'cash':
      default:
        return 'earn';
    }
  };

  const getEntryTypeLabel = (type: EntryType) => {
    switch (type) {
      case 'trip': return 'Trip';
      case 'fuel': return 'Fuel';
      case 'tip': return 'Tip';
      case 'cash': return 'Cash';
      default: return type;
    }
  };

  return (
    <div className="entries-screen screen" role="main">
      <header className="entries-header">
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
        <h1 className="entries-title">Aaj ki entries</h1>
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

      <div className="entries-list" role="list" aria-label="Aaj ki entries">
        {hasEntries ? (
          entries.map((entry) => {
            const isConfirming = deleteConfirmId === entry.id;
            const amountClass = getEntryTypeClass(entry.type);

            return (
              <article
                key={entry.id}
                className="entry-row"
                role="listitem"
              >
                <div className="entry-row-info">
                  <div className={`entry-row-type ${entry.type}`}>
                    <span aria-hidden="true">
                      {entry.type === 'trip' && '🛵'}
                      {entry.type === 'fuel' && '⛽'}
                      {entry.type === 'tip' && '💰'}
                      {entry.type === 'cash' && '💵'}
                    </span>
                    {getEntryTypeLabel(entry.type)}
                  </div>
                  <span className="entry-row-time">
                    {formatTime(entry.created_at)}
                    {entry.note && ` · ${entry.note}`}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className={`entry-row-amount tabular-nums ${amountClass}`}>
                    {amountClass === 'spend' ? '-' : '+'}{entry.amount} ₹
                  </span>
                  {isConfirming ? (
                    <div className="confirm-sheet-actions" style={{ gap: '8px', flexDirection: 'row' }}>
                      <button
                        className="btn btn-secondary"
                        style={{ padding: '8px 12px', minHeight: '48px' }}
                        onClick={() => onDeleteEntry('')}
                        type="button"
                      >
                        Nahi
                      </button>
                      <button
                        className="btn btn-danger"
                        style={{ padding: '8px 12px', minHeight: '48px' }}
                        onClick={() => onDeleteConfirm(entry.id)}
                        type="button"
                      >
                        Haan
                      </button>
                    </div>
                  ) : (
                    <button
                      className="entry-row-delete"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label={`Delete ${getEntryTypeLabel(entry.type)} entry of ${entry.amount} rupees`}
                      type="button"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  )}
                </div>
              </article>
            );
          })
        ) : (
          <div className="entries-empty empty-state">
            <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            <p className="empty-state-title">Aaj koi entry nahi</p>
            <p className="empty-state-text">
              Mic dabao aur bolo: "Airport se 340"
            </p>
          </div>
        )}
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
          className="bottom-bar-item active"
          onClick={() => {}}
          type="button"
          aria-current="page"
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