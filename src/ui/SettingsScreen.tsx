/**
 * Settings Screen - S7
 * Language, read aloud toggle, clear all data
 */

import { useState, useEffect, useCallback } from 'react';
import { repository } from '@/ledger';
import { getVoiceService } from '@/voice/VoiceService';

interface SettingsScreenProps {
  onNavigate: (screen: 'home' | 'totals' | 'entries' | 'text-input') => void;
  userName: string;
  onNameChange: (name: string) => void;
}

export function SettingsScreen({ onNavigate, userName, onNameChange }: SettingsScreenProps) {
  const [readAloud, setReadAloud] = useState(true);
  const [language, setLanguage] = useState<'hindi' | 'english' | 'odia' | 'telugu' | 'hinglish'>('hindi');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showClearConfirmTwice, setShowClearConfirmTwice] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const voiceService = getVoiceService();

  useEffect(() => {
    const savedReadAloud = localStorage.getItem('chalak-read-aloud');
    if (savedReadAloud !== null) {
      setReadAloud(savedReadAloud === 'true');
    }
    const savedLang = localStorage.getItem('chalak-language');
    if (savedLang) {
      setLanguage(savedLang as typeof language);
    }
  }, []);

  const handleReadAloudChange = useCallback((enabled: boolean) => {
    setReadAloud(enabled);
    localStorage.setItem('chalak-read-aloud', enabled.toString());
  }, []);

  const handleLanguageChange = useCallback((lang: typeof language) => {
    setLanguage(lang);
    localStorage.setItem('chalak-language', lang);
  }, []);

  const handleClearData = useCallback(async () => {
    if (showClearConfirmTwice) {
      setIsClearing(true);
      try {
        await repository.clear();
        onNameChange(''); // Reset name to trigger name entry screen
        setShowClearConfirm(false);
        setShowClearConfirmTwice(false);
        onNavigate('home');
      } catch {
        // Error handled silently
      } finally {
        setIsClearing(false);
      }
    } else {
      setShowClearConfirmTwice(true);
      // Reset after 3 seconds
      setTimeout(() => setShowClearConfirmTwice(false), 3000);
    }
  }, [showClearConfirmTwice, onNameChange, onNavigate]);

  const languages = [
    { value: 'hindi', label: 'Hindi (हिंदी)' },
    { value: 'english', label: 'English' },
    { value: 'hinglish', label: 'Hinglish' },
    { value: 'odia', label: 'Odia (ଓଡ଼ିଆ)' },
    { value: 'telugu', label: 'Telugu (తెలుగు)' },
  ];

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <h1 className="app-title">Settings</h1>
        <button
          className="icon-btn"
          onClick={() => onNavigate('home')}
          aria-label="Back to Home"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </button>
      </header>

      <main className="screen">
        {/* User name display */}
        <section className="section">
          <div className="settings-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
            <div className="settings-label">Your Name</div>
            <input
              className="input"
              value={userName}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="Apna naam likho"
              style={{ width: '100%', maxWidth: '280px' }}
            />
          </div>
        </section>

        {/* Language */}
        <section className="section">
          <div className="settings-item">
            <div className="settings-info">
              <div className="settings-label">Language / Bhasha</div>
              <div className="settings-desc">Voice input aur output ke liye bhasha chunein</div>
            </div>
            <select
              className="select"
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value as typeof language)}
            >
              {languages.map((lang) => (
                <option key={lang.value} value={lang.value}>{lang.label}</option>
              ))}
            </select>
          </div>
        </section>

        {/* Read Aloud Toggle */}
        <section className="section">
          <div className="settings-item">
            <div className="settings-info">
              <div className="settings-label">Read Aloud / Bolo</div>
              <div className="settings-desc">Entries aur totals ko awaaz mein sunein</div>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={readAloud}
                onChange={(e) => handleReadAloudChange(e.target.checked)}
              />
              <span className="toggle-slider" />
            </label>
          </div>
        </section>

        {/* Voice Support Info */}
        <section className="section">
          <div className="settings-item">
            <div className="settings-info">
              <div className="settings-label">Voice Support</div>
              <div className="settings-desc">
                {voiceService.isSupported()
                  ? 'Browser voice input/output supported ✓'
                  : 'Voice nahi chal raha. Text input use karein.'}
              </div>
            </div>
          </div>
        </section>

        {/* Clear Data - Danger Zone */}
        <section className="section" style={{ marginTop: '32px', paddingTop: '24px', borderTop: '2px solid var(--line)' }}>
          <div className="settings-item">
            <div className="settings-info">
              <div className="settings-label" style={{ color: 'var(--spend)' }}>Clear All Data</div>
              <div className="settings-desc">Saari entries, totals aur settings delete ho jayengi. Ye wapas nahi aa sakti.</div>
            </div>
          </div>

          <div className="settings-item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '12px', marginTop: '16px' }}>
            <button
              className="btn btn-danger"
              onClick={() => {
                setShowClearConfirm(true);
                setShowClearConfirmTwice(false);
              }}
              disabled={isClearing}
              style={{ height: '56px' }}
            >
              {isClearing ? 'Delete kar rahe hain...' : showClearConfirmTwice ? 'Pakka? Ek baar aur dabao' : 'Sab delete karo'}
            </button>
            {showClearConfirm && (
              <div style={{ textAlign: 'center', fontSize: '14px', color: 'var(--muted)' }}>
                Do baar dabana padega. 3 second mein reset ho jayega.
              </div>
            )}
          </div>
        </section>

        {/* App Version */}
        <section className="section" style={{ marginTop: '32px', textAlign: 'center' }}>
          <div style={{ fontSize: '14px', color: 'var(--muted)' }}>
            Chalak Diary v0.1 — Round 2 Prototype
          </div>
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
    </div>
  );
}