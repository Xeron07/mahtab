import { MahtabError } from './errors';
import type { CivilDate } from './types';

export const MINUTE = 60_000;
export const DAY = 86_400_000;

const formatters = new Map<string, Intl.DateTimeFormat>();

/** `Intl.DateTimeFormat` is expensive to build, so instances are shared. */
export function dateFormat(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = locale + JSON.stringify(options);
  let format = formatters.get(key);
  if (!format) formatters.set(key, (format = new Intl.DateTimeFormat(locale, options)));
  return format;
}

/** The calendar day that `instant` falls on in `timeZone`. */
export function civilDate(instant: Date, timeZone: string): CivilDate {
  const parts = dateFormat('en-US', { timeZone, calendar: 'gregory', numberingSystem: 'latn', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(instant);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${get('year').padStart(4, '0')}-${get('month')}-${get('day')}`;
}

/** Noon UTC on the given day: a safe anchor for calendar maths. */
export function anchor(date: CivilDate): Date {
  const instant = new Date(`${date}T12:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(instant.getTime()) || instant.toISOString().slice(0, 10) !== date) {
    throw new MahtabError('INVALID_DATE', `"${date}" is not a real date in YYYY-MM-DD form.`);
  }
  return instant;
}

export const fromAnchor = (instant: Date): CivilDate => instant.toISOString().slice(0, 10);
export const addDays = (date: CivilDate, days: number): CivilDate => fromAnchor(new Date(anchor(date).getTime() + days * DAY));
export const daysBetween = (from: CivilDate, to: CivilDate): number => Math.round((anchor(to).getTime() - anchor(from).getTime()) / DAY);

export function isTimeZone(timeZone: unknown): timeZone is string {
  try {
    return typeof timeZone === 'string' && timeZone !== '' && Boolean(new Intl.DateTimeFormat('en', { timeZone }));
  } catch {
    return false;
  }
}

export const deviceTimeZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone;
