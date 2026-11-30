interface MicButtonProps {
  state: 'idle' | 'listening' | 'processing' | 'disabled';
  onClick: () => void;
  disabled?: boolean;
  'aria-label': string;
}

export function MicButton({ state, onClick, disabled, 'aria-label': ariaLabel }: MicButtonProps) {
  const isDisabled = disabled || state === 'disabled';
  
  return (
    <button
      className={`mic-button ${state} ${isDisabled ? 'disabled' : ''}`}
      onClick={onClick}
      disabled={isDisabled}
      aria-label={ariaLabel}
      aria-pressed={state === 'listening'}
      type="button"
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3z"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M19 10v2a7 7 0 0 1-14 0v-2"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="12"
          y1="19"
          x2="12"
          y2="22"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}