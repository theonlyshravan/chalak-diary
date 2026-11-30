/**
 * Entries Screen - S5
 * Shows today's entries with delete buttons
 */

import { useState, useEffect, type ReactElement } from 'react';
import { repository, getTodayLocal } from '@/ledger';
import { getVoiceService } from '@/voice/VoiceService';
import type { Entry } from '@/types';

interface EntriesScreenProps {
  onNavigate: (screen: 'home' | 'totals' | 'settings' | 'text-input') => void;
}

export function EntriesScreen({ onNavigate }: EntriesScreenProps) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const voiceService = getVoiceService();
  const [readAloudEnabled, setReadAloudEnabled] = useState(true);

  const loadEntries = async () => {
    setIsLoading(true);
    const todayEntries = await repository.getByDate(getTodayLocal());
    // Sort by created_at descending (newest first)
    todayEntries.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    setEntries(todayEntries);
    setIsLoading(false);
  };

  useEffect(() => {
    loadEntries();
    const saved = localStorage.getItem('chalak-read-aloud');
    if (saved !== null) {
      setReadAloudEnabled(saved === 'true');
    }
  }, []);

  // Listen for storage changes
  useEffect(() => {
    const handleStorage = () => loadEntries();
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [loadEntries]);

  const speak = async (text: string) => {
    if (readAloudEnabled) {
      try {
        await voiceService.speak(text, 'hi-IN');
      } catch {
        // Silently fail
      }
    }
  };

  const handleDelete = async (entry: Entry) => {
    setShowDeleteConfirm(entry.id);
  };

  const confirmDelete = async (entryId: string) => {
    const entry = entries.find(e => e.id === entryId);
    if (!entry) return;

    try {
      setDeletingId(entryId);
      await repository.deleteById(entryId);
      const typeLabels: Record<string, string> = {
        trip: 'Trip',
        fuel: 'Petrol',
        tip: 'Tip',
        cash: 'Cash',
      };
      const label = typeLabels[entry.type] || entry.type;
      const msg = `Entry hata di, ${entry.amount} ${label}`;
      setEntries((prev) => prev.filter((e) => e.id !== entryId));
      await speak(msg);
    } catch {
      // Error handled silently
    } finally {
      setDeletingId(null);
      setShowDeleteConfirm(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(null);
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('hi-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const typeLabels: Record<string, string> = {
    trip: 'Trip',
    fuel: 'Petrol',
    tip: 'Tip',
    cash: 'Cash',
  };

  const typeIcons: Record<string, ReactElement> = {
    trip: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 16c0 3.866-3.134 7-7 7s-7-3.134-7-7" />
        <path d="M10 6h4" />
        <path d="M12 4v2" />
        <path d="M8 16c0 2.209 1.791 4 4 4s4-1.791 4-4" />
      </svg>
    ),
    fuel: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <line x1="2" y1="9" x2="22" y2="9" />
        <line x1="2" y1="15" x2="22" y2="15" />
        <line x1="2" y1="9" x2="2" y2="15" />
        <line x1="22" y1="9" x2="22" y2="15" />
        <path d="M14 6v-2a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v2" />
      </svg>
    ),
    tip: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2v20" />
        <path d="M17 7H7" />
        <path d="M18 12H6" />
        <path d="M19 17H5" />
      </svg>
    ),
    cash: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <h1 className="app-title">Aaj ki Entries</h1>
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
        {isLoading ? (
          <div style={{ textAlign: 'center', color: 'var(--muted)', padding: '32px', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            Load kar rahe hain...
          </div>
        ) : entries.length === 0 ? (
          <div className="empty-state" style={{ flex: 1 }}>
            <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
            <div className="empty-state-title">Aaj koi entry nahi</div>
            <div className="empty-state-desc">
              Mic dabao aur bolo: Airport se 340
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="entry-row"
                style={{ opacity: deletingId === entry.id ? 0.5 : 1, transition: 'opacity 0.2s' }}
              >
                <div className="entry-info">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ color: entry.type === 'fuel' ? 'var(--spend)' : 'var(--earn)' }}>
                      {typeIcons[entry.type]}
                    </span>
                    <span className="entry-type">{typeLabels[entry.type] || entry.type}</span>
                  </div>
                  <span className="entry-time">{formatTime(entry.created_at)}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span className={`entry-amount tabular-nums ${entry.type === 'fuel' ? 'amount-negative' : 'amount-positive'}`}>
                    {entry.type === 'fuel' ? `-${entry.amount}` : `+${entry.amount}`}
                  </span>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(entry)}
                    disabled={deletingId === entry.id}
                    aria-label={`Delete ${typeLabels[entry.type] || entry.type} entry of ${entry.amount} rupees`}
                    aria-expanded={showDeleteConfirm === entry.id}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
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
          className="nav-btn active"
          onClick={() => {}}
          aria-current="page"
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

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <div className="dialog-overlay" onClick={cancelDelete} role="dialog" aria-modal="true" aria-labelledby="delete-title">
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <h2 id="delete-title" className="dialog-title">Delete this entry?</h2>
            <p className="dialog-text">
              Entry hata di jayegi. Wapas nahi aa sakti.
            </p>
            <div className="dialog-actions">
              <button
                className="btn btn-secondary"
                onClick={cancelDelete}
              >
                Nahi
              </button>
              <button
                className="btn btn-danger"
                onClick={() => confirmDelete(showDeleteConfirm)}
              >
                Haan, hatao
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}