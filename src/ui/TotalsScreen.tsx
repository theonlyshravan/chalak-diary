import type { Entry, Totals, Period } from '../ledger/types';

interface TotalsScreenProps {
  period: Period;
  onPeriodChange: (period: Period) => void;
  totals: Totals;
  entries: Entry[];
  onBack: () => void;
  onEntriesClick: () => void;
  onSettingsClick: () => void;
}

export function TotalsScreen({
  period,
  onPeriodChange,
  totals,
  entries,
  onBack,
  onEntriesClick,
  onSettingsClick,
}: TotalsScreenProps) {
  const hasEntries = entries.length > 0;

  const rows = [
    { label: 'Rides (trips)', value: totals.trips, type: 'earn' as const },
    { label: 'Fuel', value: totals.fuel, type: 'spend' as const },
    { label: 'App earnings', value: totals.trips, type: 'earn' as const },
    { label: 'Tips', value: totals.tips, type: 'earn' as const },
    { label: 'Cash received', value: totals.cash, type: 'earn' as const },
    { label: 'Earnings', value: totals.earnings, type: 'earn' as const },
    { label: 'Net', value: totals.net, type: (totals.net >= 0 ? 'earn' : 'spend') },
  ];

  const periodLabels: Record<Period, string> = {
    today: 'Aaj',
    week: 'Is hafte',
    month: 'Is mahine',
  };

  const periodAriaLabels: Record<Period, string> = {
    today: 'Aaj ka hisaab',
    week: 'Is hafte ka hisaab',
    month: 'Is mahine ka hisaab',
  };

  const periodOptions = ['today', 'week', 'month'] as const;
type PeriodOption = (typeof periodOptions)[number];

  return (
    <div className="totals-screen screen" role="main">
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
        <h1 className="totals-title">{periodLabels[period]} ka hisaab</h1>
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

      <div className="totals-content">
        <div className="segmented" role="tablist" aria-label="Period selection">
          {periodOptions.map((p: PeriodOption) => (
            <button
              key={p}
              className={`segmented-item ${period === p ? 'active' : ''}`}
              role="tab"
              aria-selected={period === p}
              aria-controls={`panel-${p}`}
              id={`tab-${p}`}
              onClick={() => onPeriodChange(p)}
              type="button"
            >
              {periodLabels[p]}
            </button>
          ))}
        </div>

        <div className="totals-net">
          <div className="totals-net-label">{periodLabels[period]} ka net</div>
          <div className={`totals-net-amount tabular-nums ${totals.net < 0 ? 'negative' : ''}`}>
            {totals.net >= 0 ? '+' : ''}{totals.net} ₹
          </div>
        </div>

        {hasEntries ? (
          <div className="totals-rows" role="region" aria-label={periodAriaLabels[period]}>
            {rows.map((row, idx) => (
              <div key={idx} className="totals-row">
                <span className="totals-row-label">{row.label}</span>
                <span className={`totals-row-amount tabular-nums ${row.type}`}>
                  {row.type === 'spend' ? '-' : '+'}{row.value} ₹
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="totals-empty empty-state">
            <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            <p className="empty-state-title">Is period mein koi entry nahi</p>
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
          className="bottom-bar-item active"
          onClick={() => {}}
          type="button"
          aria-current="page"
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