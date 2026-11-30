/**
 * Command parser function signatures
 * Real implementation comes in T1
 */

import { Entry, EntryType } from '../ledger/types';

export interface ParsedCommand {
  type: 'entry' | 'summary' | 'undo' | 'correction' | 'unknown';
  entry?: Omit<Entry, 'id' | 'created_at' | 'local_date'>;
  period?: 'today' | 'week' | 'month';
  correction_amount?: number;
  raw_text: string;
}

/**
 * Parse a single spoken or typed sentence into a structured command.
 * Handles: trip, fuel, tip, cash entries; summaries; undo; corrections.
 */
export function parseCommand(text: string): ParsedCommand {
  throw new Error('Not implemented - T1');
}

/**
 * Convert Hindi/English number words to integer rupees.
 * e.g. "teen sau" -> 300, "do sau pachaas" -> 250, "ek hazar" -> 1000
 */
export function parseNumberWords(text: string): number | null {
  throw new Error('Not implemented - T1');
}

/**
 * Detect if text contains a correction pattern like "nahi, N tha" or "amount N"
 */
export function detectCorrection(text: string): number | null {
  throw new Error('Not implemented - T1');
}

/**
 * Detect entry type from text when only amount is given
 */
export function detectEntryType(text: string): EntryType | null {
  throw new Error('Not implemented - T1');
}