/**
 * Ledger implementation for Chalak Diary
 * Handles entry storage, totals calculation, and period filtering
 */

import type { Entry, EntryType, Totals, Period } from './types';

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
 * In-memory repository using localStorage
 */
export class LocalStorageRepository implements LedgerRepository {
  private readonly STORAGE_KEY = 'chalak-diary-entries';

  private getEntries(): Entry[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private saveEntries(entries: Entry[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(entries));
  }

  async add(entry: Omit<Entry, 'id' | 'created_at' | 'local_date'>): Promise<Entry> {
    const entries = this.getEntries();
    const now = new Date();
    const newEntry: Entry = {
      ...entry,
      id: generateEntryId(),
      created_at: now.toISOString(),
      local_date: getTodayLocal(),
    };
    entries.push(newEntry);
    this.saveEntries(entries);
    return newEntry;
  }

  async getAll(): Promise<Entry[]> {
    return this.getEntries();
  }

  async getByDate(date: string): Promise<Entry[]> {
    return this.getEntries().filter(e => e.local_date === date);
  }

  async getByPeriod(period: Period): Promise<Entry[]> {
    return filterByPeriod(this.getEntries(), period);
  }

  async deleteLast(): Promise<Entry | null> {
    const entries = this.getEntries();
    if (entries.length === 0) return null;
    const deleted = entries.pop()!;
    this.saveEntries(entries);
    return deleted;
  }

  async deleteById(id: string): Promise<Entry | null> {
    const entries = this.getEntries();
    const index = entries.findIndex(e => e.id === id);
    if (index === -1) return null;
    const deleted = entries.splice(index, 1)[0];
    this.saveEntries(entries);
    return deleted;
  }

  async clear(): Promise<void> {
    this.saveEntries([]);
  }
}

/**
 * Calculate totals for a list of entries
 * Earnings = trips + tips + cash
 * Net = earnings - fuel
 */
export function calculateTotals(entries: Entry[]): Totals {
  const totals: Totals = {
    trips: 0,
    fuel: 0,
    tips: 0,
    cash: 0,
    earnings: 0,
    net: 0,
    entries_count: entries.length,
  };

  for (const entry of entries) {
    switch (entry.type) {
      case 'trip':
        totals.trips += entry.amount;
        break;
      case 'fuel':
        totals.fuel += entry.amount;
        break;
      case 'tip':
        totals.tips += entry.amount;
        break;
      case 'cash':
        totals.cash += entry.amount;
        break;
    }
  }

  totals.earnings = totals.trips + totals.tips + totals.cash;
  totals.net = totals.earnings - totals.fuel;

  return totals;
}

/**
 * Get totals for a specific period
 */
export function getPeriodTotals(entries: Entry[], period: Period): Totals {
  const filtered = filterByPeriod(entries, period);
  return calculateTotals(filtered);
}

/**
 * Filter entries by period (today, week, month)
 * Compares date strings to avoid timezone issues
 */
export function filterByPeriod(entries: Entry[], period: Period): Entry[] {
  const today = new Date();
  const todayStr = getTodayLocal();

  let startDate: Date;

  switch (period) {
    case 'today':
      startDate = new Date(today);
      break;
    case 'week':
      startDate = new Date(today);
      startDate.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
      break;
    case 'month':
      startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      break;
  }

  const startStr = startDate.toISOString().split('T')[0];

  return entries.filter(entry => {
    return entry.local_date >= startStr && entry.local_date <= todayStr;
  });
}

/**
 * Get today's date in YYYY-MM-DD format (local)
 */
export function getTodayLocal(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Generate a unique entry ID
 */
export function generateEntryId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Export singleton repository instance
export const repository = new LocalStorageRepository();