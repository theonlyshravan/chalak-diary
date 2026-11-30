/**
 * Command parser for Chalak Diary
 * Handles voice/text commands for entries, summaries, undo, and corrections
 */

import type { Entry, EntryType } from '../ledger/types';

export interface ParsedCommand {
  type: 'entry' | 'summary' | 'undo' | 'correction' | 'unknown';
  entry?: Omit<Entry, 'id' | 'created_at' | 'local_date'>;
  period?: 'today' | 'week' | 'month';
  correction_amount?: number;
  raw_text: string;
}

// Number word maps for Hindi and English
const HINDI_UNITS: Record<string, number> = {
  'ek': 1, 'do': 2, 'teen': 3, 'chaar': 4, 'paanch': 5,
  'chhah': 6, 'saat': 7, 'aath': 8, 'nau': 9, 'das': 10,
  'gyarah': 11, 'barah': 12, 'terah': 13, 'chaudah': 14, 'pandrah': 15,
  'solah': 16, 'satrah': 17, 'atharah': 18, 'unnis': 19, 'bees': 20,
  'ikkees': 21, 'baees': 22, 'taees': 23, 'chaubis': 24, 'pachchis': 25,
  'chhabbis': 26, 'sattais': 27, 'athais': 28, 'unnatis': 29, 'tees': 30,
};

const HINDI_TENS: Record<string, number> = {
  'tees': 30, 'chaalees': 40, 'pachaas': 50, 'saath': 60,
  'sattar': 70, 'assi': 80, 'nabbe': 90,
};

const HINDI_HUNDREDS: Record<string, number> = {
  'sau': 100, 'hazaar': 1000, 'hazar': 1000, 'lakh': 100000,
};

const ENGLISH_UNITS: Record<string, number> = {
  'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
  'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
  'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
  'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20,
  'thirty': 30, 'forty': 40, 'fifty': 50, 'sixty': 60,
  'seventy': 70, 'eighty': 80, 'ninety': 90,
};

const ENGLISH_SCALES: Record<string, number> = {
  'hundred': 100, 'thousand': 1000, 'lakh': 100000,
};

const ENTRY_TYPE_KEYWORDS: Record<EntryType, string[]> = {
  trip: ['trip', 'ride', 'fare', 'sawari', 'sawari', 'trip', 'yaatra'],
  fuel: ['fuel', 'petrol', 'diesel', 'cng', 'petrol', 'indhan', 'tel'],
  tip: ['tip', 'tip', 'bakshish', 'tip', 'inaam'],
  cash: ['cash', 'cash', 'naqd', 'naqad', 'paisa', 'rupaye'],
};

// Hindi synonyms
const HINDI_ENTRY_TYPES: Record<EntryType, string[]> = {
  trip: ['trip', 'ride', 'sawari', 'yaatra', 'safar'],
  fuel: ['petrol', 'diesel', 'cng', 'indhan', 'tel', 'fuel'],
  tip: ['tip', 'bakshish', 'inaam', 'tip'],
  cash: ['cash', 'naqd', 'naqad', 'paisa', 'rupaye', 'nakad'],
};

/**
 * Parse a single spoken or typed sentence into a structured command.
 */
export function parseCommand(text: string): ParsedCommand {
  const normalized = text.toLowerCase().trim();
  const raw_text = text;

  // Check for summary commands
  if (isSummaryCommand(normalized)) {
    return {
      type: 'summary',
      period: getPeriod(normalized),
      raw_text,
    };
  }

  // Check for undo command
  if (isUndoCommand(normalized)) {
    return { type: 'undo', raw_text };
  }

  // Check for correction
  const correctionAmount = detectCorrection(normalized);
  if (correctionAmount !== null) {
    return {
      type: 'correction',
      correction_amount: correctionAmount,
      raw_text,
    };
  }

  // Try to parse as entry
  const entry = parseEntry(normalized);
  if (entry) {
    return { type: 'entry', entry, raw_text };
  }

  return { type: 'unknown', raw_text };
}

/**
 * Check if text is a summary command
 */
function isSummaryCommand(text: string): boolean {
  const patterns = [
    /aaj\s+ka\s+hisaab/,
    /aaj\s+ka\s+hisab/,
    /today['\s]?s?\s*(summary|total|hisaab)/,
    /is\s+hafte\s+ka\s+hisaab/,
    /is\s+hafte\s+ka\s+hisab/,
    /this\s+week['\s]?s?\s*(summary|total|hisaab)/,
    /is\s+mahine\s+ka\s+hisaab/,
    /is\s+mahine\s+ka\s+hisab/,
    /this\s+month['\s]?s?\s*(summary|total|hisaab)/,
  ];
  return patterns.some(p => p.test(text));
}

/**
 * Extract period from summary command
 */
function getPeriod(text: string): 'today' | 'week' | 'month' {
  if (/aaj|today/.test(text)) return 'today';
  if (/hafte|week/.test(text)) return 'week';
  return 'month';
}

/**
 * Check if text is an undo command
 */
function isUndoCommand(text: string): boolean {
  const patterns = [
    /last\s+entry\s+hatao/,
    /last\s+entry\s+delete/,
    /undo\s+last/,
    /delete\s+last/,
    /peeche\s+wala\s+hatao/,
  ];
  return patterns.some(p => p.test(text));
}

/**
 * Detect correction pattern and extract amount
 */
export function detectCorrection(text: string): number | null {
  const patterns = [
    /nahi[,\s]+(\d+)\s*tha/,
    /nahin[,\s]+(\d+)\s*tha/,
    /nahi[,\s]+(\d+)\s*thi/,
    /amount\s+(\d+)/,
    /(\d+)\s*tha/,
    /(\d+)\s*thi/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const amount = parseInt(match[1], 10);
      if (amount > 0) return amount;
    }
  }
  return null;
}

/**
 * Parse an entry from text
 */
function parseEntry(text: string): Omit<Entry, 'id' | 'created_at' | 'local_date'> | null {
  // First try to extract amount (digits or words)
  const amountResult = extractAmount(text);
  if (amountResult === null) return null;

  const { amount, remainingText } = amountResult;

  // Determine entry type
  const type = detectEntryTypeFromText(text, remainingText);
  if (!type) return null;

  // Extract note (remaining text after removing type keywords and amount)
  const note = extractNote(text, type, amount);

  return { type, amount, note };
}

/**
 * Extract amount from text (digits or number words)
 * Rejects negative amounts and multiple numbers in one sentence
 */
function extractAmount(text: string): { amount: number; remainingText: string } | null {
  // Check for negative numbers first (minus sign followed by digits)
  if (/-\d+/.test(text)) {
    return null;
  }

  // Check for multiple numbers in the text (indicates multiple entries)
  const digitMatches = text.match(/\b\d+\b/g);
  if (digitMatches && digitMatches.length > 1) {
    return null;
  }

  // Try digits first
  const digitMatch = text.match(/\b(\d+)\b/);
  if (digitMatch) {
    const amount = parseInt(digitMatch[1], 10);
    if (amount > 0) {
      const remaining = text.replace(digitMatch[0], '').trim();
      return { amount, remainingText: remaining };
    }
  }

  // Try number words
  const wordsAmount = parseNumberWords(text);
  if (wordsAmount !== null && wordsAmount > 0) {
    // Remove number words from text (simplified)
    const remaining = text.replace(/\b(ek|do|teen|chaar|paanch|chhah|saat|aath|nau|das|gyarah|barah|terah|chaudah|pandrah|solah|satrah|atharah|unnis|bees|ikkees|baees|taees|chaubis|pachchis|chhabbis|sattais|athais|unnatis|tees|chaalees|pachaas|saath|sattar|assi|nabbe|sau|hazaar|hazar|lakh|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|lakh)\b/gi, '').trim();
    return { amount: wordsAmount, remainingText: remaining };
  }

  return null;
}

/**
 * Detect entry type from text
 */
export function detectEntryType(text: string): EntryType | null {
  const normalized = text.toLowerCase();
  return detectEntryTypeFromText(normalized, normalized);
}

function detectEntryTypeFromText(fullText: string, remainingText: string): EntryType | null {
  // Check all keywords
  for (const [type, keywords] of Object.entries(ENTRY_TYPE_KEYWORDS)) {
    for (const keyword of keywords) {
      if (fullText.includes(keyword) || remainingText.includes(keyword)) {
        return type as EntryType;
      }
    }
  }

  // Check Hindi keywords
  for (const [type, keywords] of Object.entries(HINDI_ENTRY_TYPES)) {
    for (const keyword of keywords) {
      if (fullText.includes(keyword) || remainingText.includes(keyword)) {
        return type as EntryType;
      }
    }
  }

  return null;
}

/**
 * Extract note from text
 */
function extractNote(text: string, type: EntryType, amount: number): string | undefined {
  // Remove type keywords and amount from text to get note
  let note = text;

  // Remove amount (digits)
  note = note.replace(/\b\d+\b/, '');

  // Remove type keywords
  const allKeywords = [...ENTRY_TYPE_KEYWORDS[type], ...HINDI_ENTRY_TYPES[type]];
  for (const keyword of allKeywords) {
    note = note.replace(new RegExp(`\\b${keyword}\\b`, 'gi'), '');
  }

  // Clean up
  note = note.replace(/[,\s]+/g, ' ').trim();

  return note || undefined;
}

/**
 * Convert Hindi/English number words to integer rupees
 */
export function parseNumberWords(text: string): number | null {
  const words = text.toLowerCase().split(/\s+/);
  let total = 0;
  let current = 0;
  let foundNumber = false;

  for (let i = 0; i < words.length; i++) {
    const word = words[i].replace(/[^a-z]/g, '');
    if (!word) continue;

    // Check Hindi units
    if (HINDI_UNITS[word] !== undefined) {
      current += HINDI_UNITS[word];
      foundNumber = true;
      continue;
    }

    // Check Hindi tens
    if (HINDI_TENS[word] !== undefined) {
      current += HINDI_TENS[word];
      foundNumber = true;
      continue;
    }

    // Check Hindi hundreds/thousands
    if (HINDI_HUNDREDS[word] !== undefined) {
      if (current === 0) current = 1;
      current *= HINDI_HUNDREDS[word];
      total += current;
      current = 0;
      foundNumber = true;
      continue;
    }

    // Check English units
    if (ENGLISH_UNITS[word] !== undefined) {
      current += ENGLISH_UNITS[word];
      foundNumber = true;
      continue;
    }

    // Check English scales
    if (ENGLISH_SCALES[word] !== undefined) {
      if (current === 0) current = 1;
      current *= ENGLISH_SCALES[word];
      total += current;
      current = 0;
      foundNumber = true;
      continue;
    }
  }

  total += current;
  return foundNumber ? total : null;
}