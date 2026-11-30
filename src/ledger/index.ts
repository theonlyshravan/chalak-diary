/**
 * Ledger function signatures
 * Mock implementations for T3 UI development
 * Real implementation comes in T1
 */

import type { Entry, Totals, Period } from './types';

export interface LedgerRepository {
  add(entry: Omit<Entry, 'id' | 'created_at' | 'local_date'>): Promise<Entry>;
  getAll(): Promise<Entry[]>;
  getByDate(date: string): Promise<Entry[]>;
  getByPeriod(period: Period): Promise<Entry[]>;
  deleteLast(): Promise<Entry | null>;
  deleteById(id: string): Promise<Entry | null>;
  clear(): Promise<void>;
}

/**
 * Calculate totals for a list of entries
 * Earnings = trips + tips + cash
 * Net = earnings - fuel
 */
export function calculateTotals(entries: Entry[]): Totals {
  const trips = entries.filter(e => e.type === 'trip').reduce((sum, e) => sum + e.amount, 0);
  const fuel = entries.filter(e => e.type === 'fuel').reduce((sum, e) => sum + e.amount, 0);
  const tips = entries.filter(e => e.type === 'tip').reduce((sum, e) => sum + e.amount, 0);
  const cash = entries.filter(e => e.type === 'cash').reduce((sum, e) => sum + e.amount, 0);
  const earnings = trips + tips + cash;
  const net = earnings - fuel;
  
  return {
    trips,
    fuel,
    tips,
    cash,
    earnings,
    net,
    entries_count: entries.length,
  };
}

/**
 * Get totals for a specific period
 */
export function getPeriodTotals(entries: Entry[], period: Period): Totals {
  return calculateTotals(filterByPeriod(entries, period));
}

/**
 * Filter entries by period (today, week, month)
 */
export function filterByPeriod(entries: Entry[], period: Period): Entry[] {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  
  switch (period) {
    case 'today':
      return entries.filter(e => e.local_date === todayStr);
    case 'week': {
      const weekAgo = new Date(now);
      weekAgo.setDate(now.getDate() - 7);
      const weekAgoStr = weekAgo.toISOString().split('T')[0];
      return entries.filter(e => e.local_date >= weekAgoStr && e.local_date <= todayStr);
    }
    case 'month': {
      const monthAgo = new Date(now);
      monthAgo.setMonth(now.getMonth() - 1);
      const monthAgoStr = monthAgo.toISOString().split('T')[0];
      return entries.filter(e => e.local_date >= monthAgoStr && e.local_date <= todayStr);
    }
    default:
      return entries;
  }
}

/**
 * Get today's date in YYYY-MM-DD format (local)
 */
export function getTodayLocal(): string {
  return new Date().toISOString().split('T')[0];
}

/**
 * Generate a unique entry ID
 */
export function generateEntryId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}