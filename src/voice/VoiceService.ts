/**
 * Voice Service for Chalak Diary
 * Uses browser Web Speech API (SpeechRecognition, speechSynthesis)
 */

export type VoiceServiceStatus = 'idle' | 'listening' | 'processing' | 'error';

export interface VoiceServiceCallbacks {
  onStart: () => void;
  onResult: (transcript: string, isFinal: boolean) => void;
  onError: (error: string) => void;
  onEnd: () => void;
}

export interface VoiceService {
  startListening(callbacks: VoiceServiceCallbacks): Promise<void>;
  stopListening(): void;
  speak(text: string, lang?: string): Promise<void>;
  cancelSpeak(): void;
  isSupported(): boolean;
  getStatus(): VoiceServiceStatus;
}

/**
 * Web Speech API implementation
 */
export class WebSpeechService implements VoiceService {
  private recognition: SpeechRecognition | null = null;
  private synthesis: SpeechSynthesis | null = null;
  private callbacks: VoiceServiceCallbacks | null = null;
  private status: VoiceServiceStatus = 'idle';
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.initRecognition();
      this.synthesis = window.speechSynthesis;
    }
  }

  private initRecognition(): void {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('SpeechRecognition not supported');
      return;
    }

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.lang = 'hi-IN'; // Primary: Hindi
    this.recognition.maxAlternatives = 1;

    this.recognition.onstart = () => {
      this.status = 'listening';
      this.callbacks?.onStart();
    };

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      let transcript = '';
      let isFinal = false;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        transcript += result[0].transcript;
        if (result.isFinal) {
          isFinal = true;
        }
      }

      this.callbacks?.onResult(transcript.trim(), isFinal);
    };

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      let errorMessage = 'Speech recognition error';
      switch (event.error) {
        case 'no-speech':
          errorMessage = 'No speech detected. Phir se bolo.';
          break;
        case 'audio-capture':
          errorMessage = 'Microphone not available. Likh kar dalo.';
          break;
        case 'not-allowed':
          errorMessage = 'Microphone permission denied. Likh kar dalo.';
          break;
        case 'network':
          errorMessage = 'Network error. Likh kar dalo.';
          break;
        case 'aborted':
          return; // Don't treat as error
        default:
          errorMessage = `Samajh nahi aaya: ${event.error}. Phir se bolo.`;
      }
      this.status = 'error';
      this.callbacks?.onError(errorMessage);
    };

    this.recognition.onend = () => {
      if (this.status === 'listening') {
        this.status = 'idle';
      }
      this.callbacks?.onEnd();
    };
  }

  async startListening(callbacks: VoiceServiceCallbacks): Promise<void> {
    if (!this.recognition) {
      throw new Error('Speech recognition not supported');
    }

    if (this.status === 'listening') {
      return;
    }

    this.callbacks = callbacks;
    this.status = 'listening';

    try {
      // Try Hindi first, fallback to English
      this.recognition.lang = 'hi-IN';
      this.recognition.start();
    } catch (error) {
      // Retry with English
      try {
        this.recognition.lang = 'en-IN';
        this.recognition.start();
      } catch (err) {
        this.status = 'error';
        throw new Error('Could not start speech recognition');
      }
    }
  }

  stopListening(): void {
    if (this.recognition && this.status === 'listening') {
      this.recognition.stop();
    }
  }

  async speak(text: string, lang = 'hi-IN'): Promise<void> {
    if (!this.synthesis) {
      throw new Error('Speech synthesis not supported');
    }

    // Cancel any ongoing speech
    this.cancelSpeak();

    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.volume = 1;

      // Try to find a Hindi voice
      const voices = this.synthesis!.getVoices();
      const hindiVoice = voices.find(v => v.lang.startsWith('hi') || v.lang.startsWith('en-IN'));
      if (hindiVoice) {
        utterance.voice = hindiVoice;
      }

      utterance.onend = () => {
        this.currentUtterance = null;
        resolve();
      };

      utterance.onerror = (event) => {
        this.currentUtterance = null;
        reject(new Error(`Speech synthesis error: ${event.error}`));
      };

      this.currentUtterance = utterance;
      this.synthesis!.speak(utterance);
    });
  }

  cancelSpeak(): void {
    if (this.synthesis) {
      this.synthesis.cancel();
    }
    this.currentUtterance = null;
  }

  isSupported(): boolean {
    return !!(
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition) &&
      window.speechSynthesis
    );
  }

  getStatus(): VoiceServiceStatus {
    return this.status;
  }
}

// Singleton instance
let voiceServiceInstance: VoiceService | null = null;

export function getVoiceService(): VoiceService {
  if (!voiceServiceInstance) {
    voiceServiceInstance = new WebSpeechService();
  }
  return voiceServiceInstance;
}

export function resetVoiceService(): void {
  if (voiceServiceInstance) {
    voiceServiceInstance.cancelSpeak();
    voiceServiceInstance.stopListening();
  }
  voiceServiceInstance = null;
}