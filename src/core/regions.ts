import type { CalculationSettings, Madhab, MethodName } from './types';

export interface RegionProfile extends CalculationSettings {
  /** Usual gap, in days, between the Umm al-Qura calendar and the local moon sighting. */
  hijriOffset: number;
}

const profile = (method: MethodName, madhab: Madhab = 'shafi', extra: Partial<RegionProfile> = {}): RegionProfile =>
  ({ method, madhab, fajrMargin: 0, iftarMargin: 0, hijriOffset: 0, ...extra });

const southAsia = profile('Karachi', 'hanafi', { hijriOffset: 1 });

/**
 * Bangladesh follows the Islamic Foundation timetable: 18° twilight, Fajr announced
 * 3 minutes after sehri ends, and iftar 2 minutes after sunset. See test/accuracy.test.ts.
 */
const bangladesh: RegionProfile = { ...southAsia, fajrMargin: 3, iftarMargin: 2 };

const byZone: Record<string, RegionProfile> = {
  'Asia/Dhaka': bangladesh,
  'Asia/Karachi': southAsia,
  'Asia/Kolkata': southAsia,
  'Asia/Calcutta': southAsia,
  'Asia/Kathmandu': southAsia,
  'Asia/Kabul': profile('Karachi', 'hanafi'),
  'Asia/Colombo': profile('Karachi', 'shafi', { hijriOffset: 1 }),
  'Asia/Riyadh': profile('UmmAlQura'),
  'Asia/Dubai': profile('Dubai'),
  'Asia/Kuwait': profile('Kuwait'),
  'Asia/Qatar': profile('Qatar'),
  'Asia/Tehran': profile('Tehran'),
  'Asia/Singapore': profile('Singapore'),
  'Asia/Jakarta': profile('Singapore'),
  'Asia/Kuala_Lumpur': profile('Karachi'),
  'Africa/Cairo': profile('Egyptian'),
  'Europe/Istanbul': profile('Turkey'),
  'Europe/London': profile('MoonsightingCommittee'),
};

const northAmerica = profile('NorthAmerica');
const elsewhere = profile('MuslimWorldLeague');

/** Strategy lookup: the convention mosques commonly follow in a time zone. */
export function regionFor(timeZone: string): RegionProfile {
  return byZone[timeZone] ?? (timeZone.startsWith('America/') ? northAmerica : elsewhere);
}
