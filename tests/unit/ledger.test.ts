/**
 * Unit tests for ledger
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  calculateTotals,
  getPeriodTotals,
  filterByPeriod,
  getTodayLocal,
  generateEntryId,
  LocalStorageRepository,
} from '@/ledger';
import type { Entry, EntryType } from '@/ledger/types';

describe('calculateTotals', () => {
  const createEntry = (type: EntryType, amount: number, date: string = '2026-11-30'): Entry => ({
    id: `test-${Date.now()}-${Math.random()}`,
    type,
    amount,
    created_at: new Date().toISOString(),
    local_date: date,
  });

  it('calculates totals for empty array', () => {
    const totals = calculateTotals([]);
    expect(totals).toEqual({
      trips: 0,
      fuel: 0,
      tips: 0,
      cash: 0,
      earnings: 0,
      net: 0,
      entries_count: 0,
    });
  });

  it('calculates trip totals', () => {
    const entries = [
      createEntry('trip', 300),
      createEntry('trip', 200),
    ];
    const totals = calculateTotals(entries);
    expect(totals.trips).toBe(500);
    expect(totals.earnings).toBe(500);
    expect(totals.net).toBe(500);
  });

  it('calculates fuel totals', () => {
    const entries = [
      createEntry('fuel', 400),
      createEntry('fuel', 100),
    ];
    const totals = calculateTotals(entries);
    expect(totals.fuel).toBe(500);
    expect(totals.earnings).toBe(0);
    expect(totals.net).toBe(-500);
  });

  it('calculates tip totals', () => {
    const entries = [
      createEntry('tip', 50),
      createEntry('tip', 30),
    ];
    const totals = calculateTotals(entries);
    expect(totals.tips).toBe(80);
    expect(totals.earnings).toBe(80);
    expect(totals.net).toBe(80);
  });

  it('calculates cash totals', () => {
    const entries = [
      createEntry('cash', 500),
      createEntry('cash', 200),
    ];
    const totals = calculateTotals(entries);
    expect(totals.cash).toBe(700);
    expect(totals.earnings).toBe(700);
    expect(totals.net).toBe(700);
  });

  it('calculates mixed entries correctly', () => {
    const entries = [
      createEntry('trip', 1000),
      createEntry('fuel', 300),
      createEntry('tip', 100),
      createEntry('cash', 200),
    ];
    const totals = calculateTotals(entries);
    expect(totals.trips).toBe(1000);
    expect(totals.fuel).toBe(300);
    expect(totals.tips).toBe(100);
    expect(totals.cash).toBe(200);
    expect(totals.earnings).toBe(1300); // 1000 + 100 + 200
    expect(totals.net).toBe(1000); // 1300 - 300
    expect(totals.entries_count).toBe(4);
  });

  it('handles entries with notes', () => {
    const entries = [
      { ...createEntry('trip', 300), note: 'airport to city' },
    ];
    const totals = calculateTotals(entries);
    expect(totals.trips).toBe(300);
  });
});

describe('getPeriodTotals', () => {
  const createEntry = (type: EntryType, amount: number, date: string): Entry => ({
    id: `test-${Date.now()}-${Math.random()}`,
    type,
    amount,
    created_at: new Date().toISOString(),
    local_date: date,
  });

  it('returns zeros for empty array', () => {
    const totals = getPeriodTotals([], 'today');
    expect(totals.trips).toBe(0);
    expect(totals.earnings).toBe(0);
    expect(totals.net).toBe(0);
  });
});

describe('filterByPeriod', () => {
  const createEntry = (type: EntryType, amount: number, date: string): Entry => ({
    id: `test-${Date.now()}-${Math.random()}`,
    type,
    amount,
    created_at: new Date().toISOString(),
    local_date: date,
  });

  const today = getTodayLocal();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  // Use dates within the current week and month
  const dayBeforeYesterday = new Date();
  dayBeforeYesterday.setDate(dayBeforeYesterday.getDate() - 2);
  const dayBeforeYesterdayStr = dayBeforeYesterday.toISOString().split('T')[0];

  const earlierThisWeek = new Date();
  earlierThisWeek.setDate(earlierThisWeek.getDate() - 3);
  const earlierThisWeekStr = earlierThisWeek.toISOString().split('T')[0];

  const earlierThisMonth = new Date();
  earlierThisMonth.setDate(earlierThisMonth.getDate() - 10);
  const earlierThisMonthStr = earlierThisMonth.toISOString().split('T')[0];

  it('filters today correctly', () => {
    const entries = [
      createEntry('trip', 300, today),
      createEntry('fuel', 200, yesterdayStr),
    ];
    const filtered = filterByPeriod(entries, 'today');
    expect(filtered.length).toBe(1);
    expect(filtered[0].amount).toBe(300);
  });

  it('filters week correctly', () => {
    const entries = [
      createEntry('trip', 300, today),
      createEntry('fuel', 200, yesterdayStr),
      createEntry('tip', 100, earlierThisWeekStr),
    ];
    const filtered = filterByPeriod(entries, 'week');
    // Should include today, yesterday, and earlier this week
    expect(filtered.length).toBeGreaterThanOrEqual(2);
  });

  it('filters month correctly', () => {
    const entries = [
      createEntry('trip', 300, today),
      createEntry('fuel', 200, yesterdayStr),
      createEntry('tip', 100, earlierThisMonthStr),
    ];
    const filtered = filterByPeriod(entries, 'month');
    expect(filtered.length).toBe(3);
  });
});

describe('getTodayLocal', () => {
  it('returns today in YYYY-MM-DD format', () => {
    const today = getTodayLocal();
    expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('generateEntryId', () => {
  it('generates unique ids', () => {
    const ids = new Set();
    for (let i = 0; i < 100; i++) {
      ids.add(generateEntryId());
    }
    expect(ids.size).toBe(100);
  });

  it('includes timestamp', () => {
    const id = generateEntryId();
    const timestampPart = id.split('-')[0];
    expect(parseInt(timestampPart, 10)).toBeGreaterThan(0);
  });
});

describe('LocalStorageRepository', () => {
  let repo: LocalStorageRepository;

  beforeEach(() => {
    localStorage.clear();
    repo = new LocalStorageRepository();
  });

  it('adds and retrieves entry', async () => {
    const entry = await repo.add({ type: 'trip', amount: 300, note: 'test' });
    expect(entry.id).toBeDefined();
    expect(entry.type).toBe('trip');
    expect(entry.amount).toBe(300);
    expect(entry.local_date).toBe(getTodayLocal());

    const all = await repo.getAll();
    expect(all.length).toBe(1);
    expect(all[0].amount).toBe(300);
  });

  it('filters by date', async () => {
    await repo.add({ type: 'trip', amount: 300 });
    await repo.add({ type: 'fuel', amount: 200 });

    const todayEntries = await repo.getByDate(getTodayLocal());
    expect(todayEntries.length).toBe(2);
  });

  it('deletes last entry', async () => {
    await repo.add({ type: 'trip', amount: 300 });
    await repo.add({ type: 'fuel', amount: 200 });

    const deleted = await repo.deleteLast();
    expect(deleted?.amount).toBe(200);

    const remaining = await repo.getAll();
    expect(remaining.length).toBe(1);
    expect(remaining[0].amount).toBe(300);
  });

  it('returns null when deleting from empty', async () => {
    const deleted = await repo.deleteLast();
    expect(deleted).toBeNull();
  });

  it('clears all entries', async () => {
    await repo.add({ type: 'trip', amount: 300 });
    await repo.clear();
    const all = await repo.getAll();
    expect(all.length).toBe(0);
  });

  it('getByPeriod returns correct entries', async () => {
    await repo.add({ type: 'trip', amount: 300 });
    const todayEntries = await repo.getByPeriod('today');
    expect(todayEntries.length).toBe(1);
  });
});