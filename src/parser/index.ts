/**
 * Command parser function signatures
 * Mock implementations for T3 UI development
 * Real implementation comes in T1
 */

import type { Entry, EntryType } from '../ledger/types';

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
  const lower = text.toLowerCase().trim();
  
  // Summary commands
  if (lower.includes('aaj ka hisaab') || lower === "aaj ka hisaab" || lower === "today's total") {
    return { type: 'summary', period: 'today', raw_text: text };
  }
  if (lower.includes('is hafte ka hisaab') || lower.includes('week ka hisaab')) {
    return { type: 'summary', period: 'week', raw_text: text };
  }
  if (lower.includes('is mahine ka hisaab') || lower.includes('month ka hisaab')) {
    return { type: 'summary', period: 'month', raw_text: text };
  }
  
  // Undo command
  if (lower.includes('last entry hatao') || lower.includes('delete last') || lower.includes('undo')) {
    return { type: 'undo', raw_text: text };
  }
  
  // Correction pattern
  const correctionMatch = lower.match(/(?:nahi|amount)\s*,?\s*(\d+)\s*(?:tha|hai)?/);
  if (correctionMatch) {
    const amount = parseInt(correctionMatch[1], 10);
    if (!isNaN(amount) && amount > 0) {
      return { type: 'correction', correction_amount: amount, raw_text: text };
    }
  }
  
  // Number words to number conversion
  const numberWords: Record<string, number> = {
    'ek': 1, 'do': 2, 'teen': 3, 'chaar': 4, 'paanch': 5,
    'chhah': 6, 'saat': 7, 'aath': 8, 'nau': 9, 'das': 10,
    'gayarah': 11, 'baarah': 12, 'terah': 13, 'chaudah': 14, 'pandrah': 15,
    'solah': 16, 'satrah': 17, 'athaarah': 18, 'unnis': 19, 'bees': 20,
    'tees': 30, 'chaalis': 40, 'pachaas': 50, 'saath': 60, 'sattar': 70,
    'assi': 80, 'nabbe': 90, 'sau': 100, 'hazaar': 1000,
    'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
    'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
    'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
    'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20,
    'thirty': 30, 'forty': 40, 'fifty': 50, 'sixty': 60, 'seventy': 70,
    'eighty': 80, 'ninety': 90, 'hundred': 100, 'thousand': 1000,
  };
  
  // Try to extract number from text
  let amount = 0;
  const numMatch = text.match(/(\d+)/);
  if (numMatch) {
    amount = parseInt(numMatch[1], 10);
  } else {
    // Try number words
    const words = lower.split(/\s+/);
    for (const word of words) {
      if (numberWords[word]) {
        amount = numberWords[word];
        break;
      }
    }
  }
  
  // Detect entry type
  let entryType: EntryType | null = null;
  if (lower.includes('trip') || lower.includes('ride') || lower.includes('sawari')) {
    entryType = 'trip';
  } else if (lower.includes('fuel') || lower.includes('petrol') || lower.includes('diesel') || lower.includes('tel')) {
    entryType = 'fuel';
  } else if (lower.includes('tip') || lower.includes('bakshish')) {
    entryType = 'tip';
  } else if (lower.includes('cash') || lower.includes('naqd') || lower.includes('cash received')) {
    entryType = 'cash';
  }
  
  // If we have an amount but no type, it's an unknown entry that needs clarification
  if (amount > 0 && !entryType) {
    return { type: 'unknown', raw_text: text };
  }
  
  // If we have both amount and type, it's an entry
  if (amount > 0 && entryType) {
    // Extract note (everything before the amount)
    const noteMatch = text.match(new RegExp(`(.*)\\s+${amount}`));
    const note = noteMatch ? noteMatch[1].trim() : '';
    
    return {
      type: 'entry',
      entry: { type: entryType, amount, note: note || undefined },
      raw_text: text,
    };
  }
  
  return { type: 'unknown', raw_text: text };
}

/**
 * Convert Hindi/English number words to integer rupees.
 * e.g. "teen sau" -> 300, "do sau pachaas" -> 250, "ek hazar" -> 1000
 */
export function parseNumberWords(text: string): number | null {
  // Try direct number first
  const directMatch = text.match(/(\d+)/);
  if (directMatch) {
    return parseInt(directMatch[1], 10);
  }
  
  return null;
}

/**
 * Detect if text contains a correction pattern like "nahi, N tha" or "amount N"
 */
export function detectCorrection(text: string): number | null {
  const lower = text.toLowerCase();
  const match = lower.match(/(?:nahi|amount)\s*,?\s*(\d+)\s*(?:tha|hai)?/);
  if (match) {
    const amount = parseInt(match[1], 10);
    if (!isNaN(amount) && amount > 0) {
      return amount;
    }
  }
  return null;
}

/**
 * Detect entry type from text when only amount is given
 */
export function detectEntryType(text: string): EntryType | null {
  const lower = text.toLowerCase();
  if (lower.includes('trip') || lower.includes('ride') || lower.includes('sawari')) return 'trip';
  if (lower.includes('fuel') || lower.includes('petrol') || lower.includes('diesel') || lower.includes('tel')) return 'fuel';
  if (lower.includes('tip') || lower.includes('bakshish')) return 'tip';
  if (lower.includes('cash') || lower.includes('naqd') || lower.includes('cash received')) return 'cash';
  return null;
}