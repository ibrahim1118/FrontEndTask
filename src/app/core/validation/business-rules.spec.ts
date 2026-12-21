import {
  CONTACT_NAME_MAX_LENGTH,
  isValidCompanyName,
  isValidContactName,
  isValidPhoneNumber,
  SPECIAL_COMPANY_CHARACTERS,
} from './business-rules';

describe('business rules', () => {
  describe('isValidCompanyName', () => {
    it('accepts names where a digit directly precedes a special character', () => {
      expect(isValidCompanyName('the7™')).toBe(true);
      expect(isValidCompanyName('Al2ʬageriStore')).toBe(true);
      expect(isValidCompanyName('Sunrise4©')).toBe(true);
      expect(isValidCompanyName('Nova9@Labs')).toBe(true);
      expect(isValidCompanyName('Group1§Holdings')).toBe(true);
      expect(isValidCompanyName('  the7™  ')).toBe(true);
    });

    it('accepts every supported special character', () => {
      for (const character of SPECIAL_COMPANY_CHARACTERS) {
        expect(isValidCompanyName(`Company7${character}`)).toBe(true);
      }
    });

    it('rejects special characters that are not directly preceded by a digit', () => {
      expect(isValidCompanyName('®amyToys')).toBe(false);
      expect(isValidCompanyName('Ja®ir')).toBe(false);
      expect(isValidCompanyName('ʬukiTuki')).toBe(false);
      expect(isValidCompanyName('the™7')).toBe(false);
      expect(isValidCompanyName('the™')).toBe(false);
      expect(isValidCompanyName('Company')).toBe(false);
    });

    it('rejects empty, overly long and multi-line names', () => {
      expect(isValidCompanyName('')).toBe(false);
      expect(isValidCompanyName('   ')).toBe(false);
      expect(isValidCompanyName(`${'A'.repeat(198)}7™`)).toBe(true);
      expect(isValidCompanyName(`${'A'.repeat(199)}7™`)).toBe(false);
      expect(isValidCompanyName('the7™\nNext')).toBe(false);
      expect(isValidCompanyName('the7™\tX')).toBe(false);
    });
  });

  describe('isValidContactName', () => {
    it('accepts trimmed non-empty names up to the maximum length', () => {
      expect(isValidContactName('Layla Hassan')).toBe(true);
      expect(isValidContactName('  Layla Hassan  ')).toBe(true);
      expect(isValidContactName('A'.repeat(CONTACT_NAME_MAX_LENGTH))).toBe(true);
    });

    it('rejects empty, overly long and multi-line names', () => {
      expect(isValidContactName('')).toBe(false);
      expect(isValidContactName('   ')).toBe(false);
      expect(isValidContactName('A'.repeat(CONTACT_NAME_MAX_LENGTH + 1))).toBe(false);
      expect(isValidContactName('Layla\tHassan')).toBe(false);
      expect(isValidContactName('Layla\nHassan')).toBe(false);
    });
  });

  describe('isValidPhoneNumber', () => {
    it('accepts digits with an optional leading plus, spaces, dashes and parentheses', () => {
      expect(isValidPhoneNumber('0123324234')).toBe(true);
      expect(isValidPhoneNumber('+20 100 555 0199')).toBe(true);
      expect(isValidPhoneNumber('(02) 1234-5678')).toBe(true);
      expect(isValidPhoneNumber('1234567')).toBe(true);
      expect(isValidPhoneNumber('123456789012345')).toBe(true);
      expect(isValidPhoneNumber('  +20 100 555 0199  ')).toBe(true);
    });

    it('rejects wrong digit counts', () => {
      expect(isValidPhoneNumber('123456')).toBe(false);
      expect(isValidPhoneNumber('1234567890123456')).toBe(false);
      expect(isValidPhoneNumber('')).toBe(false);
      expect(isValidPhoneNumber('+ - ( )')).toBe(false);
    });

    it('rejects letters, misplaced plus signs and unsupported separators', () => {
      expect(isValidPhoneNumber('phone1234567')).toBe(false);
      expect(isValidPhoneNumber('123.456.7890')).toBe(false);
      expect(isValidPhoneNumber('12+3456789')).toBe(false);
      expect(isValidPhoneNumber('++201005550199')).toBe(false);
    });
  });
});
