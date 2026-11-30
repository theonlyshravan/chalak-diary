type StatusType = 'success' | 'error' | 'info';

interface StatusLineProps {
  message: string;
  type: StatusType;
  visible: boolean;
  onHidden?: () => void;
}

export function StatusLine({ message, type, visible, onHidden }: StatusLineProps) {
  if (!visible) return null;

  return (
    <div
      className={`status-line ${type}`}
      role="status"
      aria-live="polite"
      onAnimationEnd={onHidden}
    >
      {message}
    </div>
  );
}