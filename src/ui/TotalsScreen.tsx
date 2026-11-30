/**
 * Totals Screen - S4
 * Shows today, this week, this month totals with segmented control
 */

import { useState, useEffect } from 'react';
import { repository, getPeriodTotals } from '@/ledger';
import type { Period } from '@/types';

interface TotalsScreenProps {
  onNavigate: (screen: 'home' | 'entries' | 'settings' | 'text-input') => void;
}

export function TotalsScreen({ onNavigate }: TotalsScreenProps) {
  const [period, setPeriod] = useState<Period>('today');
  const [totals, setTotals] = useState({
    trips: 0,
    fuel: 0,
    tips: 0,
    cash: 0,
    earnings: 0,
    net: 0,
    entries_count: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const periodLabels: Record<Period, string> = {
    today: 'Aaj',
    week: 'Is hafte',
    month: 'Is mahine',
  };

  const loadTotals = async () => {
    setIsLoading(true);
    const entries = await repository.getByPeriod(period);
    const periodTotals = getPeriodTotals(entries, period);
    setTotals(periodTotals);
    setIsLoading(false);
  };

  useEffect(() => {
    loadTotals();
  }, [period]);

  const netClass = totals.net < 0 ? 'amount-negative' : 'amount-neutral';

  const rows = [
    { label: 'Rides', value: totals.trips, class: 'amount-positive' },
    { label: 'Fuel', value: totals.fuel, class: 'amount-negative' },
    { label: 'App Earnings', value: totals.trips, class: 'amount-positive' },
    { label: 'Tips', value: totals.tips, class: 'amount-positive' },
    { label: 'Cash Received', value: totals.cash, class: 'amount-positive' },
    { label: 'Earnings', value: totals.earnings, class: 'amount-positive' },
    { label: 'Net', value: totals.net, class: netClass },
  ];

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <h1 className="app-title">Hisaab</h1>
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
        {/* Segmented Control */}
        <section className="section">
          <div className="segmented-control" role="tablist" aria-label="Time period">
            {(['today', 'week', 'month'] as Period[]).map((p) => (
              <button
                key={p}
                className={`segmented-btn ${period === p ? 'active' : ''}`}
                onClick={() => setPeriod(p)}
                role="tab"
                aria-selected={period === p}
                aria-controls={`panel-${p}`}
                id={`tab-${p}`}
              >
                {periodLabels[p]}
              </button>
            ))}
          </div>
        </section>

        {/* Net Total */}
        <section className="section" style={{ textAlign: 'center', paddingTop: '24px', paddingBottom: '16px' }}>
          <div className={`tabular-nums ${netClass}`} style={{
            fontSize: '56px',
            fontWeight: 700,
            lineHeight: '60px',
          }}>
            {totals.net >= 0 ? `+${totals.net}` : totals.net}
          </div>
          <div style={{ fontSize: '16px', color: 'var(--muted)', marginTop: '8px' }}>
            {periodLabels[period]} ka net
          </div>
        </section>

        {/* Rows */}
        <section className="section">
          {isLoading ? (
            <div style={{ textAlign: 'center', color: 'var(--muted)', padding: '32px' }}>
              Load kar rahe hain...
            </div>
          ) : totals.entries_count === 0 ? (
            <div className="empty-state">
              <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              <div className="empty-state-title">Koi entry nahi</div>
              <div className="empty-state-desc">
                {period === 'today'
                  ? 'Aaj ka koi hisaab nahi. Mic dabao aur bolo.'
                  : period === 'week'
                  ? 'Is hafte ka koi hisaab nahi.'
                  : 'Is mahine ka koi hisaab nahi.'}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {rows.map((row, idx) => (
                <div
                  key={row.label}
                  className={`row row-divided ${idx === rows.length - 1 ? '' : ''}`}
                  style={{ borderBottom: idx === rows.length - 1 ? 'none' : '1px solid var(--line)' }}
                >
                  <span className="total-label">{row.label}</span>
                  <span className={`total-value tabular-nums ${row.class}`}>
                    {(row.value >= 0 && row.label !== 'Fuel') || row.label === 'Net'
                      ? row.value >= 0
                        ? `+${row.value}`
                        : row.value
                      : row.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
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
          className="nav-btn active"
          onClick={() => {}}
          aria-current="page"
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
    </div>
  );
}