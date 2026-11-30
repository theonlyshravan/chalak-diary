import type { VoiceService, VoiceEvents, VoiceState } from './types';

export type { VoiceService, VoiceEvents, VoiceState };

interface SpeechRecognitionStatic {
  new(): SpeechRecognition;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  lang: string;
  start(): void;
  stop(): void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  [index: number]: SpeechRecognitionResult;
  length: number;
}

interface SpeechRecognitionResult {
  [index: number]: SpeechRecognitionAlternative;
  length: number;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

interface WindowWithSpeech extends Window {
  SpeechRecognition: SpeechRecognitionStatic;
  webkitSpeechRecognition: SpeechRecognitionStatic;
}

const LANG_MAP: Record<string, string> = {
  hindi: 'hi-IN',
  english: 'en-IN',
  odia: 'or-IN',
  telugu: 'te-IN',
  hinglish: 'hi-IN',
};

export class WebSpeechService implements VoiceService {
  private recognition: SpeechRecognition | null = null;
  private synthesis: SpeechSynthesis | null = null;
  private state: VoiceState = 'idle';
  private events: VoiceEvents = {};
  private currentLang: string = 'hi-IN';
  private isSupported: boolean = false;

  constructor(events: VoiceEvents = {}) {
    this.events = events;
    this.init();
  }

  private init(): void {
    const win = window as unknown as WindowWithSpeech;
    const SpeechRecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    this.isSupported = !!SpeechRecognitionCtor && 'speechSynthesis' in window;

    if (!this.isSupported) {
      console.warn('Web Speech API not supported in this browser');
      return;
    }

    this.synthesis = window.speechSynthesis;

    this.recognition = new SpeechRecognitionCtor();
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.maxAlternatives = 1;
    this.recognition.lang = this.currentLang;

    this.recognition.onstart = () => {
      this.setState('listening');
      this.events.onStart?.();
    };

    this.recognition.onend = () => {
      if (this.state === 'listening') {
        this.setState('idle');
      }
      this.events.onEnd?.();
    };

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      const result = event.results[0];
      if (result && result[0]) {
        const transcript = result[0].transcript.trim();
        if (transcript) {
          this.setState('processing');
          this.events.onResult?.(transcript);
        }
      }
    };

    this.recognition.onerror = (event: any) => {
      const errorMsg = this.mapError(event.error);
      this.events.onError?.(errorMsg);
      if (this.state === 'listening') {
        this.setState('idle');
      }
    };
  }

  private mapError(error: string): string {
    switch (error) {
      case 'no-speech':
        return 'Koi awaaz nahi sunayi di. Phir se bolo.';
      case 'audio-capture':
        return 'Mic nahi chal raha. Likh kar dalo.';
      case 'not-allowed':
        return 'Mic permission chahiye. Settings mein jao.';
      case 'network':
        return 'Network error. Phir se try karo.';
      case 'aborted':
        return 'Roka gaya. Phir se bolo.';
      default:
        return 'Samajh nahi aaya. Phir se bolo.';
    }
  }

  private setState(newState: VoiceState): void {
    this.state = newState;
    this.events.onStateChange?.(newState);
  }

  async startListening(): Promise<void> {
    if (!this.isSupported || !this.recognition) {
      throw new Error('Speech recognition not supported');
    }
    if (this.state === 'listening') return;

    try {
      this.recognition.lang = this.currentLang;
      this.recognition.start();
    } catch (err) {
      this.setState('idle');
      throw err;
    }
  }

  stopListening(): void {
    if (this.recognition && this.state === 'listening') {
      this.recognition.stop();
    }
  }

  async speak(text: string, lang?: string): Promise<void> {
    if (!this.isSupported || !this.synthesis) {
      throw new Error('Speech synthesis not supported');
    }

    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang || this.currentLang;
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onend = () => {
        this.setState('idle');
        resolve();
      };

      utterance.onerror = (event) => {
        this.setState('idle');
        reject(new Error(`Speech synthesis error: ${event.error}`));
      };

      this.setState('speaking');
      this.synthesis!.speak(utterance);
    });
  }

  cancel(): void {
    if (this.recognition && this.state === 'listening') {
      this.recognition.stop();
    }
    if (this.synthesis && this.state === 'speaking') {
      this.synthesis.cancel();
    }
    this.setState('idle');
  }

  isListening(): boolean {
    return this.state === 'listening';
  }

  isSpeaking(): boolean {
    return this.state === 'speaking';
  }

  setLanguage(lang: string): void {
    this.currentLang = LANG_MAP[lang] || 'hi-IN';
    if (this.recognition) {
      this.recognition.lang = this.currentLang;
    }
  }

  getLanguage(): string {
    return this.currentLang;
  }

  getState(): VoiceState {
    return this.state;
  }

  isSupportedBrowser(): boolean {
    return this.isSupported;
  }
}

// Singleton instance
let instance: WebSpeechService | null = null;

export function getVoiceService(events?: VoiceEvents): VoiceService {
  if (!instance) {
    instance = new WebSpeechService(events);
  }
  return instance;
}

export function resetVoiceService(): void {
  if (instance) {
    instance.cancel();
    instance = null;
  }
}