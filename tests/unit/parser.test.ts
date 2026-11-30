/**
 * Unit tests for parser
 */

import { describe, it, expect } from 'vitest';
import {
  parseCommand,
  parseNumberWords,
  detectCorrection,
  detectEntryType,
} from '@/parser';

describe('parseCommand', () => {
  // Entry parsing tests
  describe('entry parsing', () => {
    it('parses trip with amount in digits', () => {
      const result = parseCommand('trip 300');
      expect(result.type).toBe('entry');
      expect(result.entry?.type).toBe('trip');
      expect(result.entry?.amount).toBe(300);
    });

    it('parses fuel with amount in digits', () => {
      const result = parseCommand('fuel 500');
      expect(result.type).toBe('entry');
      expect(result.entry?.type).toBe('fuel');
      expect(result.entry?.amount).toBe(500);
    });

    it('parses tip with amount in digits', () => {
      const result = parseCommand('tip 50');
      expect(result.type).toBe('entry');
      expect(result.entry?.type).toBe('tip');
      expect(result.entry?.amount).toBe(50);
    });

    it('parses cash with amount in digits', () => {
      const result = parseCommand('cash 1000');
      expect(result.type).toBe('entry');
      expect(result.entry?.type).toBe('cash');
      expect(result.entry?.amount).toBe(1000);
    });

    it('parses Hindi trip keywords', () => {
      const result = parseCommand('sawari 200');
      expect(result.type).toBe('entry');
      expect(result.entry?.type).toBe('trip');
      expect(result.entry?.amount).toBe(200);
    });

    it('parses Hindi fuel keywords', () => {
      const result = parseCommand('petrol 400');
      expect(result.type).toBe('entry');
      expect(result.entry?.type).toBe('fuel');
      expect(result.entry?.amount).toBe(400);
    });

    it('parses trip with note', () => {
      const result = parseCommand('airport to koramangala trip 340');
      expect(result.type).toBe('entry');
      expect(result.entry?.type).toBe('trip');
      expect(result.entry?.amount).toBe(340);
      expect(result.entry?.note).toContain('airport');
    });

    it('parses Hindi number words', () => {
      const result = parseCommand('teen sau rupaye trip');
      expect(result.type).toBe('entry');
      expect(result.entry?.type).toBe('trip');
      expect(result.entry?.amount).toBe(300);
    });

    it('parses do sau pachaas', () => {
      const result = parseCommand('fuel do sau pachaas');
      expect(result.type).toBe('entry');
      expect(result.entry?.type).toBe('fuel');
      expect(result.entry?.amount).toBe(250);
    });

    it('parses ek hazar', () => {
      const result = parseCommand('cash ek hazar');
      expect(result.type).toBe('entry');
      expect(result.entry?.type).toBe('cash');
      expect(result.entry?.amount).toBe(1000);
    });

    it('parses English number words', () => {
      const result = parseCommand('three hundred trip');
      expect(result.type).toBe('entry');
      expect(result.entry?.type).toBe('trip');
      expect(result.entry?.amount).toBe(300);
    });

    it('parses two hundred fifty', () => {
      const result = parseCommand('fuel two hundred fifty');
      expect(result.type).toBe('entry');
      expect(result.entry?.type).toBe('fuel');
      expect(result.entry?.amount).toBe(250);
    });

    it('parses one thousand', () => {
      const result = parseCommand('cash one thousand');
      expect(result.type).toBe('entry');
      expect(result.entry?.type).toBe('cash');
      expect(result.entry?.amount).toBe(1000);
    });
  });

  // Summary command tests
  describe('summary commands', () => {
    it('parses aaj ka hisaab', () => {
      const result = parseCommand('aaj ka hisaab');
      expect(result.type).toBe('summary');
      expect(result.period).toBe('today');
    });

    it('parses aaj ka hisab', () => {
      const result = parseCommand('aaj ka hisab');
      expect(result.type).toBe('summary');
      expect(result.period).toBe('today');
    });

    it('parses today summary', () => {
      const result = parseCommand('today summary');
      expect(result.type).toBe('summary');
      expect(result.period).toBe('today');
    });

    it('parses is hafte ka hisaab', () => {
      const result = parseCommand('is hafte ka hisaab');
      expect(result.type).toBe('summary');
      expect(result.period).toBe('week');
    });

    it('parses this week summary', () => {
      const result = parseCommand('this week summary');
      expect(result.type).toBe('summary');
      expect(result.period).toBe('week');
    });

    it('parses is mahine ka hisaab', () => {
      const result = parseCommand('is mahine ka hisaab');
      expect(result.type).toBe('summary');
      expect(result.period).toBe('month');
    });

    it('parses this month summary', () => {
      const result = parseCommand('this month summary');
      expect(result.type).toBe('summary');
      expect(result.period).toBe('month');
    });
  });

  // Undo command tests
  describe('undo commands', () => {
    it('parses last entry hatao', () => {
      const result = parseCommand('last entry hatao');
      expect(result.type).toBe('undo');
    });

    it('parses undo last', () => {
      const result = parseCommand('undo last');
      expect(result.type).toBe('undo');
    });

    it('parses delete last', () => {
      const result = parseCommand('delete last');
      expect(result.type).toBe('undo');
    });

    it('parses peeche wala hatao', () => {
      const result = parseCommand('peeche wala hatao');
      expect(result.type).toBe('undo');
    });
  });

  // Correction tests
  describe('corrections', () => {
    it('parses nahi 300 tha', () => {
      const result = parseCommand('nahi 300 tha');
      expect(result.type).toBe('correction');
      expect(result.correction_amount).toBe(300);
    });

    it('parses nahi, 300 tha', () => {
      const result = parseCommand('nahi, 300 tha');
      expect(result.type).toBe('correction');
      expect(result.correction_amount).toBe(300);
    });

    it('parses amount 300', () => {
      const result = parseCommand('amount 300');
      expect(result.type).toBe('correction');
      expect(result.correction_amount).toBe(300);
    });

    it('parses 300 tha', () => {
      const result = parseCommand('300 tha');
      expect(result.type).toBe('correction');
      expect(result.correction_amount).toBe(300);
    });
  });

  // Bad input tests
  describe('bad input', () => {
    it('returns unknown for zero amount', () => {
      const result = parseCommand('trip 0');
      expect(result.type).toBe('unknown');
    });

    it('returns unknown for negative amount', () => {
      const result = parseCommand('trip -100');
      expect(result.type).toBe('unknown');
    });

    it('returns unknown for unclear type with only number', () => {
      const result = parseCommand('340');
      expect(result.type).toBe('unknown');
    });

    it('returns unknown for two entries in one sentence', () => {
      const result = parseCommand('trip 300 fuel 200');
      expect(result.type).toBe('unknown');
    });

    it('returns unknown for gibberish', () => {
      const result = parseCommand('asdfghjkl');
      expect(result.type).toBe('unknown');
    });
  });
});

describe('parseNumberWords', () => {
  it('parses teen sau', () => {
    expect(parseNumberWords('teen sau')).toBe(300);
  });

  it('parses do sau pachaas', () => {
    expect(parseNumberWords('do sau pachaas')).toBe(250);
  });

  it('parses ek hazar', () => {
    expect(parseNumberWords('ek hazar')).toBe(1000);
  });

  it('parses pachas', () => {
    expect(parseNumberWords('pachaas')).toBe(50);
  });

  it('parses three hundred', () => {
    expect(parseNumberWords('three hundred')).toBe(300);
  });

  it('parses two hundred fifty', () => {
    expect(parseNumberWords('two hundred fifty')).toBe(250);
  });

  it('parses one thousand', () => {
    expect(parseNumberWords('one thousand')).toBe(1000);
  });

  it('parses fifty', () => {
    expect(parseNumberWords('fifty')).toBe(50);
  });

  it('returns null for non-number text', () => {
    expect(parseNumberWords('hello world')).toBeNull();
  });

  it('returns null for empty string', () => {
    expect(parseNumberWords('')).toBeNull();
  });
});

describe('detectCorrection', () => {
  it('detects nahi 300 tha', () => {
    expect(detectCorrection('nahi 300 tha')).toBe(300);
  });

  it('detects nahi, 300 tha', () => {
    expect(detectCorrection('nahi, 300 tha')).toBe(300);
  });

  it('detects amount 300', () => {
    expect(detectCorrection('amount 300')).toBe(300);
  });

  it('detects 300 tha', () => {
    expect(detectCorrection('300 tha')).toBe(300);
  });

  it('returns null for non-correction text', () => {
    expect(detectCorrection('trip 300')).toBeNull();
  });

  it('returns null for zero amount', () => {
    expect(detectCorrection('nahi 0 tha')).toBeNull();
  });
});

describe('detectEntryType', () => {
  it('detects trip from trip keyword', () => {
    expect(detectEntryType('trip 300')).toBe('trip');
  });

  it('detects fuel from petrol keyword', () => {
    expect(detectEntryType('petrol 400')).toBe('fuel');
  });

  it('detects tip from tip keyword', () => {
    expect(detectEntryType('tip 50')).toBe('tip');
  });

  it('detects cash from cash keyword', () => {
    expect(detectEntryType('cash 1000')).toBe('cash');
  });

  it('detects trip from sawari keyword', () => {
    expect(detectEntryType('sawari 200')).toBe('trip');
  });

  it('returns null for unknown type', () => {
    expect(detectEntryType('random text')).toBeNull();
  });
});