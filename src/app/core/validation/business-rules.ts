const SPECIAL_CHARACTER_PATTERN = '[§®™©ʬ@]';

export const COMPANY_NAME_RULE_PATTERN = new RegExp(`[0-9]${SPECIAL_CHARACTER_PATTERN}`);
export const COMPANY_NAME_MAX_LENGTH = 200;
export const CONTACT_NAME_MAX_LENGTH = 200;
export const MAX_CONTACTS_MIN = 1;
export const MAX_CONTACTS_MAX = 100;
export const MAX_AGE_MIN = 0;
export const MAX_AGE_MAX = 120;
export const PHONE_DIGITS_MIN = 7;
export const PHONE_DIGITS_MAX = 15;
export const SPECIAL_COMPANY_CHARACTERS = ['§', '®', '™', '©', 'ʬ', '@'] as const;

const ALLOWED_PHONE_PATTERN = /^\+?[0-9()\- ]+$/;

export function isValidCompanyName(name: string): boolean {
  const trimmed = name.trim();

  return (
    trimmed.length > 0 &&
    trimmed.length <= COMPANY_NAME_MAX_LENGTH &&
    !hasControlCharacters(trimmed) &&
    COMPANY_NAME_RULE_PATTERN.test(trimmed)
  );
}

export function isValidContactName(name: string): boolean {
  const trimmed = name.trim();

  return (
    trimmed.length > 0 &&
    trimmed.length <= CONTACT_NAME_MAX_LENGTH &&
    !hasControlCharacters(trimmed)
  );
}

export function isValidPhoneNumber(phoneNumber: string): boolean {
  const trimmed = phoneNumber.trim();

  if (!ALLOWED_PHONE_PATTERN.test(trimmed)) {
    return false;
  }

  const digitCount = (trimmed.match(/[0-9]/g) ?? []).length;
  return digitCount >= PHONE_DIGITS_MIN && digitCount <= PHONE_DIGITS_MAX;
}

export function hasControlCharacters(value: string): boolean {
  return /[\t\r\n]/.test(value);
}
