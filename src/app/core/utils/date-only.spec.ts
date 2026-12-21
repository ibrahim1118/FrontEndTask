import {
  calculateAge,
  formatDateOnly,
  latestBirthdayForMaxAge,
  parseDateOnly,
  toDateOnlyString,
  todayDateOnly,
} from './date-only';

describe('date-only utilities', () => {
  describe('parseDateOnly', () => {
    it('parses valid calendar dates as local dates', () => {
      const date = parseDateOnly('2024-02-29');

      expect(date).not.toBeNull();
      expect(date?.getFullYear()).toBe(2024);
      expect(date?.getMonth()).toBe(1);
      expect(date?.getDate()).toBe(29);
    });

    it('rejects impossible and malformed dates', () => {
      expect(parseDateOnly('2023-02-29')).toBeNull();
      expect(parseDateOnly('2024-04-31')).toBeNull();
      expect(parseDateOnly('2024-13-01')).toBeNull();
      expect(parseDateOnly('2024-1-1')).toBeNull();
      expect(parseDateOnly('21/12/1996')).toBeNull();
      expect(parseDateOnly('')).toBeNull();
    });
  });

  describe('toDateOnlyString and todayDateOnly', () => {
    it('formats dates with zero-padded month and day', () => {
      expect(toDateOnlyString(new Date(2026, 0, 5))).toBe('2026-01-05');
      expect(toDateOnlyString(new Date(2026, 11, 21))).toBe('2026-12-21');
    });

    it('uses the supplied date for todayDateOnly', () => {
      expect(todayDateOnly(new Date(2026, 11, 21, 23, 59))).toBe('2026-12-21');
    });
  });

  describe('calculateAge', () => {
    const today = new Date(2026, 11, 21);

    it('returns the age reached on the birthday, allowing equality', () => {
      expect(calculateAge('1996-12-21', today)).toBe(30);
    });

    it('does not count a birthday that has not arrived yet this year', () => {
      expect(calculateAge('1996-12-22', today)).toBe(29);
    });

    it('counts a birthday that passed earlier this year', () => {
      expect(calculateAge('1996-12-20', today)).toBe(30);
      expect(calculateAge('1995-12-21', today)).toBe(31);
    });

    it('handles newborn and leap-day birthdays', () => {
      expect(calculateAge('2026-12-21', today)).toBe(0);
      expect(calculateAge('2000-02-29', new Date(2026, 1, 28))).toBe(25);
      expect(calculateAge('2000-02-29', new Date(2026, 2, 1))).toBe(26);
    });

    it('returns null for future or invalid birthdays', () => {
      expect(calculateAge('2026-12-22', today)).toBeNull();
      expect(calculateAge('not-a-date', today)).toBeNull();
      expect(calculateAge('', today)).toBeNull();
    });
  });

  describe('latestBirthdayForMaxAge', () => {
    it('returns the latest allowed birthday for the age limit', () => {
      expect(latestBirthdayForMaxAge(30, new Date(2026, 11, 21))).toBe('1996-12-21');
      expect(latestBirthdayForMaxAge(0, new Date(2026, 11, 21))).toBe('2026-12-21');
    });
  });

  describe('formatDateOnly', () => {
    it('formats a date for display', () => {
      expect(formatDateOnly('1996-12-21')).toBe('21 Dec 1996');
      expect(formatDateOnly('2024-02-29')).toBe('29 Feb 2024');
    });

    it('returns invalid input unchanged', () => {
      expect(formatDateOnly('2023-02-29')).toBe('2023-02-29');
      expect(formatDateOnly('unknown')).toBe('unknown');
    });
  });
});
