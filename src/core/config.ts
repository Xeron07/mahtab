import { anchor } from './dates';
import { MahtabError } from './errors';
import { toLocation } from './location';
import type { MahtabConfig, MahtabOptions, ReminderChannel, ReminderEvent } from './types';

export const reminderEvents: readonly ReminderEvent[] = ['sehri', 'iftar', 'fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const defaults: MahtabConfig = {
  location: 'auto',
  fallbackLocation: 'dhaka',
  askForLocation: false,
  calculation: {},
  ramadan: {},
  reminders: {
    ui: true,
    soft: { enabled: true, before: 15, events: [...reminderEvents], sound: false, notification: false },
    hard: { enabled: false, before: 5, events: ['sehri', 'iftar'], sound: true, notification: false },
  },
  locale: 'en',
  labels: {},
  hour12: true,
  theme: 'auto',
  weekStart: 0,
  persist: true,
  now: () => new Date(),
};

const defined = <T extends object>(value: T | undefined): Partial<T> =>
  Object.fromEntries(Object.entries(value ?? {}).filter(([, entry]) => entry !== undefined)) as Partial<T>;

/** Merges and validates. Mistakes fail loudly here instead of showing a wrong time later. */
export function resolveConfig(base: MahtabConfig, options: MahtabOptions = {}): MahtabConfig {
  const { reminders, calculation, ramadan, labels, ...rest } = options;
  const config: MahtabConfig = {
    ...base,
    ...defined(rest),
    calculation: { ...base.calculation, ...defined(calculation) },
    ramadan: { ...base.ramadan, ...defined(ramadan) },
    labels: { ...base.labels, ...defined(labels) },
    reminders: {
      ui: reminders?.ui ?? base.reminders.ui,
      soft: { ...base.reminders.soft, ...defined(reminders?.soft) },
      hard: { ...base.reminders.hard, ...defined(reminders?.hard) },
    },
  };
  validate(config);
  return config;
}

function check(condition: boolean, message: string): asserts condition {
  if (!condition) throw new MahtabError('INVALID_CONFIG', message);
}

function validate(config: MahtabConfig): void {
  if (config.location !== 'auto') toLocation(config.location, 'config', 'en');
  toLocation(config.fallbackLocation, 'default', 'en');
  const { start, days, offset, source, update } = config.ramadan;
  if (start !== undefined) anchor(start);
  check(days === undefined || days === 29 || days === 30, 'ramadan.days must be 29 or 30.');
  check(days === undefined || start !== undefined, 'ramadan.days needs ramadan.start as well.');
  check(offset === undefined || (Number.isInteger(offset) && Math.abs(offset) <= 2), 'ramadan.offset must be a whole number from -2 to 2.');
  check(update === undefined || update === 'live' || update === 'manual', 'ramadan.update must be "live" or "manual".');
  check(source === undefined || [source].flat().every((address) => typeof address === 'string' && address !== ''), 'ramadan.source must be an address or a list of addresses.');
  check(config.locale === 'en' || config.locale === 'bn', 'locale must be "en" or "bn". Use `labels` for other languages.');
  check(Number.isInteger(config.weekStart) && config.weekStart >= 0 && config.weekStart <= 6, 'weekStart must be 0 (Sunday) to 6 (Saturday).');
  for (const key of ['fajrMargin', 'iftarMargin'] as const) {
    const margin = config.calculation[key];
    check(margin === undefined || (Number.isInteger(margin) && margin >= 0 && margin <= 30), `calculation.${key} must be 0 to 30 whole minutes.`);
  }
  for (const level of ['soft', 'hard'] as const) {
    const channel = config.reminders[level];
    const unknown = channel.events.find((event) => !reminderEvents.includes(event));
    check(!unknown, `Unknown event "${unknown}" in reminders.${level}.events.`);
    for (const event of channel.events) {
      for (const minutes of leadTimes(channel, event)) {
        check(Number.isFinite(minutes) && minutes >= 0 && minutes <= 180, `reminders.${level}.before must be 0 to 180 minutes.`);
      }
    }
  }
}

/** Lead times for one event, shortest first. An event missing from a per-event map gets none. */
export function leadTimes({ before }: ReminderChannel, event: ReminderEvent): number[] {
  const value = typeof before === 'object' && !Array.isArray(before) ? before[event] ?? [] : before;
  return [...(Array.isArray(value) ? value : [value])].sort((a, b) => a - b);
}
