import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { chime, notify } from '../browser/alerts';
import { createMahtab, type MahtabClient } from '../core/client';
import type { DaySchedule, MahtabOptions, RamadanCalendar, Reminder, Snapshot } from '../core/types';

const MahtabContext = createContext<MahtabClient | null>(null);

/**
 * Creates one client for everything below it. The client starts after mount, so server and
 * first client render agree: until then every hook returns `null` and you can show a skeleton.
 * `options` may be written inline; the client is only replaced when their content changes.
 */
export function MahtabProvider({ options = {}, children }: { options?: MahtabOptions; children: ReactNode }) {
  const [client, setClient] = useState<MahtabClient | null>(null);
  const latest = useRef(options);
  latest.current = options;
  const content = JSON.stringify(options);

  useEffect(() => {
    const next = createMahtab({ ...latest.current, now: () => latest.current.now?.() ?? new Date() });
    setClient(next);
    return () => next.destroy();
  }, [content]);

  return <MahtabContext.Provider value={client}>{children}</MahtabContext.Provider>;
}

const never = () => () => {};

/** Re-renders only when the selected value changes, not on every tick. */
function useSelected<T>(select: (snapshot: Snapshot) => T): T | null {
  const client = useContext(MahtabContext);
  return useSyncExternalStore(client?.subscribe ?? never, () => (client ? select(client.getSnapshot()) : null), () => null);
}

/** The client, for `format`, `setLocation`, `useDeviceLocation` and so on. `null` until mounted. */
export const useMahtab = (): MahtabClient | null => useContext(MahtabContext);

/** Live data, updated every second. */
export const useMahtabSnapshot = (): Snapshot | null => useSelected((snapshot) => snapshot);

/** The month and today. Updates when the day, location or settings change, not every second. */
export function useMahtabCalendar(): (RamadanCalendar & { today: DaySchedule }) | null {
  const client = useContext(MahtabContext);
  const date = useSelected((snapshot) => snapshot.today.date);
  // A new object whenever the client recalculates, which makes it a reliable change marker.
  const calculation = useSelected((snapshot) => snapshot.calculation);
  return useMemo(
    () => (client && date && calculation ? { ...client.getCalendar(), today: client.getDay(date) } : null),
    [client, date, calculation],
  );
}

export interface ReminderMessage { reminder: Reminder; title: string; detail: string }

/** Calls `onReminder` for each reminder, after the configured sound and system notification. */
export function useMahtabReminders(onReminder: (message: ReminderMessage) => void): void {
  const client = useContext(MahtabContext);
  const latest = useRef(onReminder);
  latest.current = onReminder;
  useEffect(() => client?.on('reminder', (reminder) => {
    const channel = client.getConfig().reminders[reminder.level];
    const words = client.describeReminder(reminder);
    if (channel.sound) chime();
    if (channel.notification && !reminder.preview) notify(words.title, words.detail, reminder.id);
    latest.current({ reminder, ...words });
  }), [client]);
}
