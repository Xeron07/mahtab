import { leadTimes } from './config';
import { MINUTE } from './dates';
import type { Store } from './storage';
import type { DaySchedule, Reminder, ReminderChannel, ReminderEvent, ReminderLevel, ReminderSettings } from './types';

const prayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;

export function eventTime(day: DaySchedule, event: ReminderEvent): Date {
  return event === 'sehri' ? day.sehriEnd : event === 'iftar' ? day.iftar : day.times[event];
}

/**
 * Events that deserve a reminder on a given day. Sehri and iftar exist only in Ramadan,
 * where they stand in for Fajr and Maghrib so nobody is told the same thing twice.
 */
function eventsFor(day: DaySchedule, channel: ReminderChannel): ReminderEvent[] {
  const wants = (event: ReminderEvent) => channel.events.includes(event);
  const sehri = day.ramadanDay !== null && wants('sehri');
  const iftar = day.ramadanDay !== null && wants('iftar');
  return [
    ...(sehri ? ['sehri' as const] : []),
    ...(iftar ? ['iftar' as const] : []),
    ...prayers.filter((name) => wants(name) && !(name === 'fajr' && sehri) && !(name === 'maghrib' && iftar)),
  ];
}

export interface DueReminder { reminder: Reminder; /** Longer lead times this one makes redundant. */ covers: string[] }

/**
 * Pure: which reminders are open at `now`. Each is a window rather than an instant, so a page
 * opened late, or a laptop waking from sleep, still gets it with the true remaining time.
 */
export function dueReminders(days: DaySchedule[], settings: ReminderSettings, now: Date): DueReminder[] {
  const due: DueReminder[] = [];
  for (const level of ['hard', 'soft'] as const satisfies readonly ReminderLevel[]) {
    const channel = settings[level];
    if (!channel.enabled) continue;
    for (const day of days) {
      for (const event of eventsFor(day, channel)) {
        const at = eventTime(day, event);
        const remainingMs = at.getTime() - now.getTime();
        const id = (minutes: number) => `${level}|${event}|${day.date}|${minutes}`;
        const open = leadTimes(channel, event).filter((minutes) =>
          minutes === 0 ? remainingMs <= 0 && remainingMs > -MINUTE : remainingMs > 0 && remainingMs <= minutes * MINUTE);
        const [closest, ...rest] = open;
        if (closest === undefined) continue;
        due.push({
          reminder: { id: id(closest), level, event, at, minutesBefore: closest, remainingMs: Math.max(0, remainingMs), day, preview: false },
          covers: rest.map(id),
        });
      }
    }
  }
  return due;
}

/** Remembers what was shown, so a reload or a second tab does not repeat it. */
export class ReminderLog {
  constructor(private readonly store: Store, private readonly zone: () => string) {}

  /** Returns the reminders not seen before and records them as seen. */
  take(due: DueReminder[], now: Date): Reminder[] {
    if (due.length === 0) return [];
    const seen = Object.entries(this.store.read<Record<string, number>>('seen') ?? {}).filter(([, expiry]) => expiry > now.getTime());
    const log = new Map(seen);
    const key = (id: string) => `${this.zone()}|${id}`;
    const fresh = due.filter(({ reminder }) => !log.has(key(reminder.id)));
    if (fresh.length === 0) return [];
    for (const { reminder, covers } of fresh) {
      for (const id of [reminder.id, ...covers]) log.set(key(id), reminder.at.getTime() + 60 * MINUTE);
    }
    this.store.write('seen', Object.fromEntries(log));
    const interrupting = new Set(fresh.filter(({ reminder }) => reminder.level === 'hard').map(({ reminder }) => reminder.event));
    return fresh.map(({ reminder }) => reminder).filter(({ level, event }) => level === 'hard' || !interrupting.has(event));
  }
}
