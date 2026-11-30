/**
 * Ledger function signatures
 * Real implementation comes in T1
 */

import { Entry, EntryType, Totals, Period } from './types';

export interface LedgerRepository {
  add(entry: Omit<Entry, 'id' | 'created_at' | 'local_date'>): Promise<Entry>;
  getAll(): Promise<Entry[]>;
  getByDate(date: string): Promise<Entry[]>;
  getByPeriod(period: Period): Promise<Entry[]>;
  deleteLast(): Promise<Entry | null>;
  clear(): Promise<void>;
}

/**
 * Calculate totals for a list of entries
 */
export function calculateTotals(entries: Entry[]): Totals {
  throw new Error('Not implemented - T1');
}

/**
 * Get totals for a specific period
 */
export function getPeriodTotals(entries: Entry[], period: Period): Totals {
  throw new Error('Not implemented - T1');
}

/**
 * Filter entries by period (today, week, month)
 */
export function filterByPeriod(entries: Entry[], period: Period): Entry[] {
  throw new Error('Not implemented - T1');
}

/**
 * Get today's date in YYYY-MM-DD format (local)
 */
export function getTodayLocal(): string {
  throw new Error('Not implemented - T1');
}

/**
 * Generate a unique entry ID
 */
export function generateEntryId(): string {
  throw new Error('Not implemented - T1');
}