/**
 * Core types for Chalak Diary ledger
 */

export type EntryType = 'trip' | 'fuel' | 'tip' | 'cash';

export type Period = 'today' | 'week' | 'month';

export interface Entry {
  id: string;
  type: EntryType;
  amount: number;
  note?: string;
  created_at: string; // ISO timestamp
  local_date: string; // YYYY-MM-DD
}

export interface Totals {
  trips: number;
  fuel: number;
  tips: number;
  cash: number;
  earnings: number; // trips + tips + cash
  net: number; // earnings - fuel
  entries_count: number;
}

export interface PeriodTotals {
  period: Period;
  totals: Totals;
  entries: Entry[];
}