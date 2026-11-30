/**
 * Mic Button Component
 * Variants: Idle, Listening, Processing
 */

interface MicButtonProps {
  onPress: () => void;
  status: 'idle' | 'listening' | 'processing' | 'error';
  disabled?: boolean;
}

export function MicButton({ onPress, status, disabled = false }: MicButtonProps) {
  const className = `mic-button ${status}`;

  return (
    <button
      className={className}
      onClick={onPress}
      disabled={disabled}
      aria-pressed={status === 'listening'}
      aria-label={status === 'listening' ? 'Sun raha hoon...' : status === 'processing' ? 'Process kar rahe hain...' : 'Bolo'}
      style={{ width: '120px', height: '120px' }}
    >
      <svg className="mic-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {status === 'listening' ? (
          // Listening state - animated bars
          <>
            <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="22" />
            <line x1="8" y1="23" x2="16" y2="23" />
          </>
        ) : status === 'processing' ? (
          // Processing state - spinner
          <>
            <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" />
            <circle cx="12" cy="12" r="8" strokeDasharray="32" strokeDashoffset="8" style={{ animation: 'spin 1s linear infinite' }} />
          </>
        ) : (
          // Idle state - mic icon
          <>
            <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="22" />
            <line x1="8" y1="23" x2="16" y2="23" />
          </>
        )}
      </svg>
    </button>
  );
}