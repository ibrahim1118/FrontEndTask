const pad = (value: number): string => String(value).padStart(2, '0');

export function parseDateOnly(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }

  return date;
}

export function toDateOnlyString(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayDateOnly(today = new Date()): string {
  return toDateOnlyString(today);
}

export function calculateAge(birthday: string, today = new Date()): number | null {
  const birthDate = parseDateOnly(birthday);

  if (!birthDate) {
    return null;
  }

  const current = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  if (birthDate > current) {
    return null;
  }

  let age = current.getFullYear() - birthDate.getFullYear();
  const birthdayHasPassed =
    current.getMonth() > birthDate.getMonth() ||
    (current.getMonth() === birthDate.getMonth() && current.getDate() >= birthDate.getDate());

  if (!birthdayHasPassed) {
    age -= 1;
  }

  return age;
}

export function latestBirthdayForMaxAge(maxAge: number, today = new Date()): string {
  const earliestAllowedBirthday = new Date(
    today.getFullYear() - maxAge,
    today.getMonth(),
    today.getDate(),
  );
  return toDateOnlyString(earliestAllowedBirthday);
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatDateOnly(value: string): string {
  const date = parseDateOnly(value);

  if (!date) {
    return value;
  }

  return `${pad(date.getDate())} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}
