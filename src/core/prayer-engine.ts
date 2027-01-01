import { CalculationMethod, Coordinates as AdhanCoordinates, HighLatitudeRule, PolarCircleResolution, PrayerTimes } from 'adhan';
import { anchor, MINUTE } from './dates';
import { MahtabError } from './errors';
import type { CalculationSettings, CivilDate, Coordinates, DaySchedule } from './types';

const floorMinute = (ms: number) => Math.floor(ms / MINUTE) * MINUTE;
const ceilMinute = (ms: number) => Math.ceil(ms / MINUTE) * MINUTE;
const nearestMinute = (ms: number) => Math.round(ms / MINUTE) * MINUTE;

/**
 * Adapter over `adhan`, which does the astronomy. This layer owns the rounding:
 * every minute shown errs towards keeping the fast and the prayer valid. Sehri rounds
 * down, iftar never precedes sunset, and prayers never start early.
 */
export function calculateDay(date: CivilDate, place: Coordinates, settings: CalculationSettings, isRamadan: boolean): Pick<DaySchedule, 'times' | 'sehriEnd' | 'iftar'> {
  const coordinates = new AdhanCoordinates(place.latitude, place.longitude);
  const params = CalculationMethod[settings.method]();
  params.madhab = settings.madhab;
  params.rounding = 'none';
  params.highLatitudeRule = HighLatitudeRule.recommended(coordinates);
  params.polarCircleResolution = PolarCircleResolution.AqrabYaum;
  // Umm al-Qura delays Isha from 90 to 120 minutes after Maghrib in Ramadan.
  if (settings.method === 'UmmAlQura' && isRamadan) params.adjustments.isha += 30;

  const day = anchor(date);
  // adhan reads the *local* Y/M/D of the date it is given.
  const raw = new PrayerTimes(coordinates, new Date(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), 12), params);
  const all = [raw.fajr, raw.sunrise, raw.dhuhr, raw.asr, raw.maghrib, raw.isha];
  if (all.some((time) => Number.isNaN(time.getTime()))) {
    throw new MahtabError('NO_TIMES', `No prayer times can be calculated for ${date} at ${place.latitude}, ${place.longitude}.`);
  }

  const sehriEnd = floorMinute(raw.fajr.getTime());
  const sunset = raw.maghrib.getTime();
  const iftar = Math.max(ceilMinute(sunset), nearestMinute(sunset + settings.iftarMargin * MINUTE));
  return {
    sehriEnd: new Date(sehriEnd),
    iftar: new Date(iftar),
    times: {
      fajr: new Date(sehriEnd + Math.max(1, settings.fajrMargin) * MINUTE),
      sunrise: new Date(floorMinute(raw.sunrise.getTime())),
      dhuhr: new Date(ceilMinute(raw.dhuhr.getTime())),
      asr: new Date(ceilMinute(raw.asr.getTime())),
      maghrib: new Date(iftar),
      isha: new Date(ceilMinute(raw.isha.getTime())),
    },
  };
}
