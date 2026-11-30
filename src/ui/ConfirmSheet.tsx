/**
 * Confirm Sheet - S3
 * Shows read-back of entry with Yes/No buttons
 */

import { useEffect, useRef } from 'react';
import type { ParsedCommand } from '@/parser';

interface ConfirmSheetProps {
  command: ParsedCommand;
  onConfirm: (correctionAmount?: number) => void;
  onReject: () => void;
  onCorrection: (amount: number) => void;
  isProcessing?: boolean;
  readAloud: (text: string) => Promise<void>;
}

export function ConfirmSheet({
  command,
  onConfirm,
  onReject,
  onCorrection,
  isProcessing = false,
  readAloud,
}: ConfirmSheetProps) {
  const hasReadRef = useRef(false);
  const entry = command.entry;

  // Build read-back text
  const getReadBackText = (): string => {
    if (!entry) return '';
    const typeLabels: Record<string, string> = {
      trip: 'Trip',
      fuel: 'Petrol',
      tip: 'Tip',
      cash: 'Cash',
    };
    const typeLabel = typeLabels[entry.type] || entry.type;
    const notePart = entry.note ? `, ${entry.note}` : '';
    return `${typeLabel}, ${entry.amount} rupees${notePart}. Sahi hai?`;
  };

  const readBackText = getReadBackText();

  // Read aloud when sheet opens
  useEffect(() => {
    if (!hasReadRef.current && readBackText) {
      hasReadRef.current = true;
      readAloud(readBackText).catch(console.error);
    }
  }, [readAloud, readBackText]);

  // Handle keyboard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'y' || e.key === 'Y' || e.key === 'Enter') {
        onConfirm();
      } else if (e.key === 'n' || e.key === 'N' || e.key === 'Escape') {
        onReject();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onConfirm, onReject]);

  if (!entry) return null;

  const typeLabels: Record<string, string> = {
    trip: 'Trip',
    fuel: 'Petrol',
    tip: 'Tip',
    cash: 'Cash',
  };

  const typeLabel = typeLabels[entry.type] || entry.type;
  const amountClass = entry.type === 'fuel' ? 'amount-negative' : 'amount-positive';

  return (
    <>
      <div className="confirm-sheet-overlay" onClick={onReject} aria-hidden="true" />
      <div
        className="confirm-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-live="polite"
      >
      <div className="sr-only" id="confirm-title">
        {typeLabel} {entry.amount} rupees
      </div>

      <div style={{ textAlign: 'center', marginBottom: '16px' }}>
        <div className="tabular-nums" style={{
          fontSize: '40px',
          fontWeight: 700,
          lineHeight: '44px',
          color: entry.type === 'fuel' ? '#B91C1C' : '#15803D',
        }}>
          {entry.amount}
        </div>
        <div style={{
          fontSize: '22px',
          fontWeight: 600,
          lineHeight: '28px',
          color: '#0E1B1A',
          marginTop: '4px',
        }}>
          {typeLabel}
        </div>
        {entry.note && (
          <div style={{
            fontSize: '16px',
            lineHeight: '22px',
            color: '#4B5563',
            marginTop: '4px',
            maxWidth: '280px',
            marginLeft: 'auto',
            marginRight: 'auto',
          }}>
            {entry.note}
          </div>
        )}
      </div>

      <div
        style={{
          fontSize: '18px',
          lineHeight: '26px',
          color: '#0E1B1A',
          marginBottom: '24px',
          padding: '0 8px',
        }}
        aria-live="polite"
      >
        {readBackText}
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          className="btn btn-secondary"
          onClick={onReject}
          disabled={isProcessing}
          style={{ flex: 1, height: '56px' }}
        >
          Nahi
        </button>
        <button
          className="btn btn-primary"
          onClick={() => onConfirm()}
          disabled={isProcessing}
          style={{ flex: 1, height: '56px' }}
        >
          {isProcessing ? 'Samajh rahe hain...' : 'Haan, save karo'}
        </button>
      </div>
    </div>
    </>
  );
}