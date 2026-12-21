import { FormControl } from '@angular/forms';

import { latestBirthdayForMaxAge } from '../utils/date-only';
import {
  companyNameRule,
  integerInRange,
  maxContactAgeRule,
  maxTrimmedLength,
  noControlCharacters,
  notFutureDate,
  phoneNumberRule,
  trimmedRequired,
  validDateOnly,
} from './validators';

describe('validators', () => {
  describe('trimmedRequired', () => {
    it('requires a non-blank string', () => {
      expect(trimmedRequired(new FormControl(''))).toEqual({ required: true });
      expect(trimmedRequired(new FormControl('   '))).toEqual({ required: true });
      expect(trimmedRequired(new FormControl(null))).toEqual({ required: true });
      expect(trimmedRequired(new FormControl('value'))).toBeNull();
    });
  });

  describe('maxTrimmedLength', () => {
    const validator = maxTrimmedLength(5);

    it('measures the trimmed value', () => {
      expect(validator(new FormControl('  abcde  '))).toBeNull();
      expect(validator(new FormControl('abcdef'))).toEqual({
        maxLength: { requiredLength: 5, actualLength: 6 },
      });
      expect(validator(new FormControl(null))).toBeNull();
    });
  });

  describe('noControlCharacters', () => {
    it('rejects tabs and line breaks', () => {
      expect(noControlCharacters(new FormControl('Layla\tHassan'))).toEqual({
        controlCharacters: true,
      });
      expect(noControlCharacters(new FormControl('Layla\nHassan'))).toEqual({
        controlCharacters: true,
      });
      expect(noControlCharacters(new FormControl('Layla Hassan'))).toBeNull();
    });
  });

  describe('companyNameRule', () => {
    it('enforces the naming rule only for non-empty values', () => {
      expect(companyNameRule(new FormControl(''))).toBeNull();
      expect(companyNameRule(new FormControl('the7™'))).toBeNull();
      expect(companyNameRule(new FormControl('Al2ʬageriStore'))).toBeNull();
      expect(companyNameRule(new FormControl('®amyToys'))).toEqual({ companyNameRule: true });
      expect(companyNameRule(new FormControl(`${'A'.repeat(199)}7™`))).toEqual({
        companyNameRule: true,
      });
    });
  });

  describe('phoneNumberRule', () => {
    it('validates filled phone numbers and ignores empty ones', () => {
      expect(phoneNumberRule(new FormControl(''))).toBeNull();
      expect(phoneNumberRule(new FormControl('+20 100 555 0199'))).toBeNull();
      expect(phoneNumberRule(new FormControl('12345'))).toEqual({ phoneNumber: true });
      expect(phoneNumberRule(new FormControl('phone1234567'))).toEqual({ phoneNumber: true });
    });
  });

  describe('integerInRange', () => {
    const required = integerInRange(1, 100);
    const optional = integerInRange(0, 120, true);

    it('requires a value unless the range is optional', () => {
      expect(required(new FormControl(null))).toEqual({ required: true });
      expect(required(new FormControl(''))).toEqual({ required: true });
      expect(optional(new FormControl(null))).toBeNull();
      expect(optional(new FormControl(''))).toBeNull();
    });

    it('accepts boundaries and rejects out-of-range or fractional values', () => {
      expect(required(new FormControl(1))).toBeNull();
      expect(required(new FormControl(100))).toBeNull();
      expect(required(new FormControl(0))).toEqual({ range: { min: 1, max: 100 } });
      expect(required(new FormControl(101))).toEqual({ range: { min: 1, max: 100 } });
      expect(required(new FormControl(1.5))).toEqual({ integer: true });
      expect(optional(new FormControl(0))).toBeNull();
      expect(optional(new FormControl(120))).toBeNull();
      expect(optional(new FormControl(121))).toEqual({ range: { min: 0, max: 120 } });
    });
  });

  describe('validDateOnly', () => {
    it('accepts real calendar dates and ignores empty values', () => {
      expect(validDateOnly(new FormControl(''))).toBeNull();
      expect(validDateOnly(new FormControl('2024-02-29'))).toBeNull();
      expect(validDateOnly(new FormControl('2023-02-29'))).toEqual({ dateOnly: true });
      expect(validDateOnly(new FormControl('21/12/1996'))).toEqual({ dateOnly: true });
    });
  });

  describe('notFutureDate', () => {
    it('rejects dates after today', () => {
      expect(notFutureDate(new FormControl('2000-01-01'))).toBeNull();
      expect(notFutureDate(new FormControl('2999-01-01'))).toEqual({ futureDate: true });
      expect(notFutureDate(new FormControl('2023-02-29'))).toBeNull();
    });
  });

  describe('maxContactAgeRule', () => {
    it('allows contacts exactly at the limit and rejects older ones', () => {
      const atLimit = new FormControl(latestBirthdayForMaxAge(30));
      const overLimit = new FormControl(latestBirthdayForMaxAge(31));
      const validator = maxContactAgeRule(() => 30);

      expect(validator(atLimit)).toBeNull();
      expect(validator(overLimit)).toEqual({ maxContactAge: { max: 30, actual: 31 } });
    });

    it('skips validation when no age limit is configured', () => {
      const oldBirthday = new FormControl(latestBirthdayForMaxAge(80));
      expect(maxContactAgeRule(() => null)(oldBirthday)).toBeNull();
    });

    it('re-evaluates against the current limit', () => {
      let limit: number | null = 31;
      const control = new FormControl(latestBirthdayForMaxAge(31));
      const validator = maxContactAgeRule(() => limit);

      expect(validator(control)).toBeNull();

      limit = 30;
      expect(validator(control)).toEqual({ maxContactAge: { max: 30, actual: 31 } });
    });
  });
});
