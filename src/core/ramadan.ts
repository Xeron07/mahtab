import { addDays, anchor, dateFormat, daysBetween, fromAnchor, DAY } from './dates';
import { MahtabError } from './errors';
import type { AnnouncedDates, CivilDate, RamadanSeason, RamadanSettings } from './types';

interface HijriDate { year: number; month: number; day: number }

function toHijri(date: CivilDate): HijriDate {
  const format = dateFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });
  if (format.resolvedOptions().calendar !== 'islamic-umalqura') {
    throw new MahtabError('UNSUPPORTED', 'This runtime has no Umm al-Qura calendar. Pass `ramadan.start` from a runtime with full Intl data.');
  }
  const parts = format.formatToParts(anchor(date));
  const get = (type: string) => Number.parseInt(parts.find((part) => part.type === type)?.value ?? '', 10);
  return { year: get('year'), month: get('month'), day: get('day') };
}

const HIJRI_EPOCH = Date.UTC(622, 6, 19, 12);
const starts = new Map<number, CivilDate>();

/** Umm al-Qura date of 1 Ramadan: estimate from mean lunar years, then find the exact day. */
function ummAlQuraStart(hijriYear: number): CivilDate {
  const cached = starts.get(hijriYear);
  if (cached) return cached;
  const estimate = fromAnchor(new Date(HIJRI_EPOCH + Math.floor((hijriYear - 1) * 354.36707 + 8 * 29.530589) * DAY));
  for (let shift = -5; shift <= 5; shift++) {
    const date = addDays(estimate, shift);
    const hijri = toHijri(date);
    if (hijri.year === hijriYear && hijri.month === 9 && hijri.day === 1) {
      starts.set(hijriYear, date);
      return date;
    }
  }
  throw new MahtabError('INVALID_DATE', `Ramadan ${hijriYear} AH is outside the supported calendar range.`);
}

/** Sightings never differ more than this from the calculation, so anything further off is a mistake. */
const MAX_SHIFT = 2;

/**
 * Ramadan begins with a moon sighting, so a calculated date is only ever "expected".
 * It is "confirmed" for a Hijri year once announced, by the date feed or else by `settings.start`.
 */
export class RamadanResolver {
  private readonly ownYear: number | null;

  constructor(
    private readonly settings: RamadanSettings,
    private readonly offset: number,
    private readonly feed: AnnouncedDates = {},
    private readonly timeZone = '',
  ) {
    // Mid-month is unambiguous even when local sighting differs by a day or two.
    this.ownYear = settings.start ? toHijri(addDays(settings.start, 14)).year : null;
  }

  byYear(hijriYear: number): RamadanSeason {
    const expected = addDays(ummAlQuraStart(hijriYear), this.offset);
    const announced = this.fromFeed(hijriYear, expected) ?? (hijriYear === this.ownYear ? this.settings : null);
    const start = announced?.start ?? expected;
    const days = announced?.days ?? 30;
    return {
      hijriYear, start, days,
      end: addDays(start, days - 1),
      status: announced ? 'confirmed' : 'expected',
      lastDayTentative: !announced?.days,
    };
  }

  /** The feed comes from the network, so an entry that cannot be right is ignored. */
  private fromFeed(hijriYear: number, expected: CivilDate): { start: CivilDate; days?: 29 | 30 } | null {
    const entry = this.feed[hijriYear]?.[this.timeZone];
    if (!entry || typeof entry.start !== 'string') return null;
    try {
      if (!(Math.abs(daysBetween(expected, entry.start)) <= MAX_SHIFT)) return null;
    } catch {
      return null;
    }
    return entry.days === 29 || entry.days === 30 ? { start: entry.start, days: entry.days } : { start: entry.start };
  }

  /** The Ramadan that `date` falls in, or the next one. */
  currentOrNext(date: CivilDate): RamadanSeason {
    let season = this.byYear(toHijri(date).year - 1);
    while (season.end < date) season = this.byYear(season.hijriYear + 1);
    return season;
  }

  dayOf(date: CivilDate): { ramadanDay: number | null; tentative: boolean } {
    const season = this.currentOrNext(date);
    if (date < season.start) return { ramadanDay: null, tentative: false };
    const ramadanDay = daysBetween(season.start, date) + 1;
    return { ramadanDay, tentative: season.lastDayTentative && ramadanDay === 30 };
  }
}
