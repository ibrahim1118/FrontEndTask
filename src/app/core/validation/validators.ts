import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

import { calculateAge, parseDateOnly } from '../utils/date-only';
import {
  COMPANY_NAME_MAX_LENGTH,
  COMPANY_NAME_RULE_PATTERN,
  CONTACT_NAME_MAX_LENGTH,
  hasControlCharacters,
  isValidPhoneNumber,
} from './business-rules';

export function trimmedRequired(control: AbstractControl): ValidationErrors | null {
  const value = control.value;

  if (typeof value !== 'string' || value.trim().length === 0) {
    return { required: true };
  }

  return null;
}

export function maxTrimmedLength(maxLength: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (typeof value !== 'string') {
      return null;
    }

    const length = value.trim().length;
    return length > maxLength
      ? { maxLength: { requiredLength: maxLength, actualLength: length } }
      : null;
  };
}

export function noControlCharacters(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && hasControlCharacters(control.value)
    ? { controlCharacters: true }
    : null;
}

export function companyNameRule(control: AbstractControl): ValidationErrors | null {
  const value = control.value;

  if (typeof value !== 'string' || value.trim().length === 0) {
    return null;
  }

  const trimmed = value.trim();

  if (trimmed.length > COMPANY_NAME_MAX_LENGTH || !COMPANY_NAME_RULE_PATTERN.test(trimmed)) {
    return { companyNameRule: true };
  }

  return null;
}

export function phoneNumberRule(control: AbstractControl): ValidationErrors | null {
  const value = control.value;

  if (typeof value !== 'string' || value.trim().length === 0) {
    return null;
  }

  return isValidPhoneNumber(value) ? null : { phoneNumber: true };
}

export function integerInRange(min: number, max: number, optional = false): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (value === null || value === undefined || value === '') {
      return optional ? null : { required: true };
    }

    if (typeof value !== 'number' || !Number.isInteger(value)) {
      return { integer: true };
    }

    return value < min || value > max ? { range: { min, max } } : null;
  };
}

export function validDateOnly(control: AbstractControl): ValidationErrors | null {
  const value = control.value;

  if (typeof value !== 'string' || value.trim().length === 0) {
    return null;
  }

  return parseDateOnly(value) ? null : { dateOnly: true };
}

export function notFutureDate(control: AbstractControl): ValidationErrors | null {
  const value = control.value;

  if (typeof value !== 'string' || !value) {
    return null;
  }

  const date = parseDateOnly(value);

  if (!date) {
    return null;
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  return date > today ? { futureDate: true } : null;
}

export function maxContactAgeRule(maxAge: () => number | null): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const limit = maxAge();
    const value = control.value;

    if (limit === null || typeof value !== 'string' || !value) {
      return null;
    }

    const age = calculateAge(value);

    if (age === null) {
      return null;
    }

    return age > limit ? { maxContactAge: { max: limit, actual: age } } : null;
  };
}

export const CONTACT_NAME_VALIDATORS = [
  trimmedRequired,
  maxTrimmedLength(CONTACT_NAME_MAX_LENGTH),
  noControlCharacters,
];

export const BIRTHDAY_BASE_VALIDATORS = [trimmedRequired, validDateOnly, notFutureDate];
