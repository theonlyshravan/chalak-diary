/**
 * Main App Component
 * Handles routing between screens and global state
 */

import { useState, useEffect, useCallback } from 'react';
import { HomeScreen } from '@/ui/HomeScreen';
import { TotalsScreen } from '@/ui/TotalsScreen';
import { EntriesScreen } from '@/ui/EntriesScreen';
import { TextInputScreen } from '@/ui/TextInputScreen';
import { SettingsScreen } from '@/ui/SettingsScreen';
import { NameScreen } from '@/ui/NameScreen';
import { repository } from '@/ledger';
import { getVoiceService } from '@/voice/VoiceService';
import './styles/index.css';

type Screen = 'name' | 'home' | 'totals' | 'entries' | 'text-input' | 'settings';

function App() {
  const [screen, setScreen] = useState<Screen>('name');
  const [userName, setUserName] = useState('');
  const [voiceSupported, setVoiceSupported] = useState(true);
  const voiceService = getVoiceService();

  // Check for existing user name on load
  useEffect(() => {
    const savedName = localStorage.getItem('chalak-user-name');
    if (savedName) {
      setUserName(savedName);
      setScreen('home');
    } else {
      setScreen('name');
    }
    // Check voice support
    setVoiceSupported(voiceService.isSupported());
  }, []);

  const navigate = useCallback((newScreen: Screen) => {
    setScreen(newScreen);
  }, []);

  const handleNameComplete = useCallback((name: string) => {
    setUserName(name);
    localStorage.setItem('chalak-user-name', name);
    setScreen('home');
  }, []);

  const handleNameChange = useCallback((name: string) => {
    setUserName(name);
    localStorage.setItem('chalak-user-name', name);
  }, []);

  // Handle keyboard shortcuts globally
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape goes back to home
      if (e.key === 'Escape' && screen !== 'home' && screen !== 'name') {
        setScreen('home');
      }
      // Space/Enter on mic (when on home)
      if ((e.key === ' ' || e.key === 'Enter') && screen === 'home') {
        const activeElement = document.activeElement;
        if (activeElement === document.body || activeElement?.tagName === 'BUTTON') {
          e.preventDefault();
          // Let the mic button handle it
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [screen]);

  const renderScreen = () => {
    switch (screen) {
      case 'name':
        return <NameScreen onComplete={handleNameComplete} />;
      case 'home':
        return (
          <HomeScreen
            onNavigate={navigate}
            userName={userName}
          />
        );
      case 'totals':
        return <TotalsScreen onNavigate={navigate} />;
      case 'entries':
        return <EntriesScreen onNavigate={navigate} />;
      case 'text-input':
        return <TextInputScreen onNavigate={navigate} />;
      case 'settings':
        return (
          <SettingsScreen
            onNavigate={navigate}
            userName={userName}
            onNameChange={handleNameChange}
          />
        );
      default:
        return <HomeScreen onNavigate={navigate} userName={userName} />;
    }
  };

  return (
    <div className="app-container" style={{ minHeight: '100vh' }}>
      {renderScreen()}
    </div>
  );
}

export default App;