import type { EntryType } from '../ledger/types';

interface ConfirmSheetProps {
  isOpen: boolean;
  onConfirm: () => void;
  onReject: () => void;
  entry: {
    type: EntryType;
    amount: number;
    note?: string;
  } | null;
  readbackText: string;
  isUpdating?: boolean;
}

export function ConfirmSheet({
  isOpen,
  onConfirm,
  onReject,
  entry,
  readbackText,
  isUpdating,
}: ConfirmSheetProps) {
  if (!isOpen || !entry) return null;

  const amountClass = entry.type === 'fuel' ? 'spend' : 'earn';

  return (
    <div className="confirm-sheet" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="confirm-sheet-header">
        <span id="confirm-title" className="confirm-sheet-type">
          {entry.type}
        </span>
        <span className={`confirm-sheet-amount ${amountClass} tabular-nums`}>
          {entry.amount} ₹
        </span>
        {entry.note && (
          <span className="confirm-sheet-note">{entry.note}</span>
        )}
      </div>
      <div className="confirm-sheet-readback" aria-live="polite">
        {isUpdating ? 'Samajh rahe hain...' : readbackText}
      </div>
      <div className="confirm-sheet-actions">
        <button
          className="btn btn-secondary"
          onClick={onReject}
          disabled={isUpdating}
          type="button"
        >
          Nahi
        </button>
        <button
          className="btn btn-primary"
          onClick={onConfirm}
          disabled={isUpdating}
          type="button"
        >
          Haan, save karo
        </button>
      </div>
    </div>
  );
}