/**
 * VoiceService interface
 * All speech goes through this interface.
 * The Web Speech implementation is the only one for Round 2.
 * A later version can add Sarvam or BHASHINI behind the same interface.
 */

export interface VoiceService {
  startListening(): Promise<void>;
  stopListening(): void;
  speak(text: string, lang?: string): Promise<void>;
  cancel(): void;
  isListening(): boolean;
  isSpeaking(): boolean;
  setLanguage(lang: string): void;
  getLanguage(): string;
  isSupportedBrowser(): boolean;
}

export type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';

export interface VoiceEvents {
  onResult?: (text: string) => void;
  onError?: (error: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
  onStateChange?: (state: VoiceState) => void;
}