import { anchor, dateFormat } from './dates';
import type { CivilDate, Labels, Locale, MahtabConfig } from './types';

const en: Labels = {
  ramadan: 'Ramadan', sehri: 'Sehri', iftar: 'Iftar',
  sehriEnds: 'Sehri ends', iftarAt: 'Iftar', sehriEndsIn: 'Sehri ends in', iftarIn: 'Iftar in',
  fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha',
  day: 'Day', date: 'Date', prayerTimes: 'Prayer times', calendar: 'Ramadan calendar', now: 'Now', today: 'Today',
  prayerIn: '{name} in', startsInDays: 'Ramadan begins in {n} days', startsTomorrow: 'Ramadan begins tomorrow', firstFast: 'First fast, {date}',
  expected: 'Expected dates, subject to moon sighting', confirmed: 'Confirmed dates', tentativeDay: 'Only if the moon is not sighted on the 29th',
  location: 'Location', useMyLocation: 'Use my location', locating: 'Finding you…', locationFailed: 'Could not get your location. Choose a city instead.',
  yourLocation: 'Your location', near: 'Near {city}', defaultLocation: '{city} (default)',
  close: 'Close', dismiss: 'Dismiss', gotIt: 'Got it',
  reminderSehri: 'Sehri ends in {time}', reminderIftar: 'Iftar in {time}', reminderPrayer: '{name} in {time}',
  nowSehri: 'Sehri has ended', nowIftar: 'It is time for iftar', nowPrayer: 'It is time for {name}',
  minutes: '{n} minutes', minute: '{n} minute', at: 'at {time}',
};

const bn: Labels = {
  ramadan: 'রমজান', sehri: 'সেহরি', iftar: 'ইফতার',
  sehriEnds: 'সেহরির শেষ সময়', iftarAt: 'ইফতার', sehriEndsIn: 'সেহরি শেষ হতে বাকি', iftarIn: 'ইফতারের বাকি',
  fajr: 'ফজর', sunrise: 'সূর্যোদয়', dhuhr: 'যোহর', asr: 'আসর', maghrib: 'মাগরিব', isha: 'এশা',
  day: 'রোজা', date: 'তারিখ', prayerTimes: 'নামাজের সময়সূচি', calendar: 'রমজানের সময়সূচি', now: 'এখন', today: 'আজ',
  prayerIn: '{name} শুরু হতে বাকি', startsInDays: 'রমজান শুরু হতে {n} দিন বাকি', startsTomorrow: 'আগামীকাল রমজান শুরু', firstFast: 'প্রথম রোজা, {date}',
  expected: 'সম্ভাব্য তারিখ, চাঁদ দেখার ওপর নির্ভরশীল', confirmed: 'নিশ্চিত তারিখ', tentativeDay: '২৯ তারিখে চাঁদ দেখা না গেলে',
  location: 'অবস্থান', useMyLocation: 'আমার অবস্থান ব্যবহার করুন', locating: 'অবস্থান খোঁজা হচ্ছে…', locationFailed: 'অবস্থান পাওয়া যায়নি। একটি শহর বেছে নিন।',
  yourLocation: 'আপনার অবস্থান', near: '{city}-এর কাছে', defaultLocation: '{city} (ডিফল্ট)',
  close: 'বন্ধ করুন', dismiss: 'সরান', gotIt: 'ঠিক আছে',
  reminderSehri: 'সেহরি শেষ হতে {time} বাকি', reminderIftar: 'ইফতারের {time} বাকি', reminderPrayer: '{name} শুরু হতে {time} বাকি',
  nowSehri: 'সেহরির সময় শেষ', nowIftar: 'ইফতারের সময় হয়েছে', nowPrayer: '{name}-এর সময় হয়েছে',
  minutes: '{n} মিনিট', minute: '{n} মিনিট', at: '{time}',
};

const dictionaries: Record<Locale, Labels> = { en, bn };

/** Every piece of text and number formatting, bound to one config and time zone. */
export class Formatter {
  readonly labels: Labels;
  private readonly tag: string;

  constructor(private readonly config: Pick<MahtabConfig, 'locale' | 'labels' | 'hour12'>, private readonly timeZone: string) {
    this.labels = { ...dictionaries[config.locale], ...config.labels };
    this.tag = config.locale === 'bn' ? 'bn-BD' : 'en-GB';
  }

  text(key: keyof Labels, values: Record<string, string> = {}): string {
    return this.labels[key].replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);
  }

  /** Localised digits, optionally zero-padded. */
  number(value: number, pad = 1): string {
    const digits = String(value).padStart(pad, '0');
    return this.config.locale === 'bn' ? digits.replace(/\d/g, (digit) => '০১২৩৪৫৬৭৮৯'[Number(digit)]!) : digits;
  }

  /** `5:18 am`, or `05:18` when `hour12` is off. */
  time(instant: Date): string {
    const parts = dateFormat('en-US', { timeZone: this.timeZone, hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).formatToParts(instant);
    const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
    const [hour, minute] = [get('hour') % 24, get('minute')];
    if (!this.config.hour12) return `${this.number(hour, 2)}:${this.number(minute, 2)}`;
    return `${this.number(hour % 12 || 12)}:${this.number(minute, 2)} ${hour < 12 ? 'am' : 'pm'}`;
  }

  /** `2:05:09`; rounds up so a countdown reaches zero exactly on time. */
  duration(ms: number): string {
    const total = Math.max(0, Math.ceil(ms / 1000));
    return `${this.number(Math.floor(total / 3600))}:${this.number(Math.floor(total / 60) % 60, 2)}:${this.number(total % 60, 2)}`;
  }

  minutes(ms: number): string {
    const n = Math.max(1, Math.ceil(ms / 60_000));
    return this.text(n === 1 ? 'minute' : 'minutes', { n: this.number(n) });
  }

  date(date: CivilDate, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }): string {
    return dateFormat(this.tag, { ...options, timeZone: 'UTC', calendar: 'gregory' }).format(anchor(date));
  }
}
