// @vitest-environment happy-dom
import { act, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { MahtabOptions } from '../src';
import type { MahtabClient } from '../src/core/client';
import { MahtabProvider, useMahtab, useMahtabCalendar, useMahtabReminders, useMahtabSnapshot } from '../src/react';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
let client: MahtabClient | null;
let calendarRenders = 0;
const reminders: string[] = [];

function Countdown() {
  client = useMahtab();
  const snapshot = useMahtabSnapshot();
  useMahtabReminders(({ title }) => reminders.push(title));
  return <p>{snapshot && client ? `${client.format.time(snapshot.fasting.next!.at)} ${client.format.duration(snapshot.fasting.next!.remainingMs)}` : 'loading'}</p>;
}
function Month() {
  const calendar = useMahtabCalendar();
  calendarRenders++;
  return <b>{calendar?.days[0]?.date} {calendar?.location.label}</b>;
}
const App = ({ options }: { options?: MahtabOptions }) => (
  <StrictMode><MahtabProvider options={{ location: 'dhaka', persist: false, ...options }}><Countdown /><Month /></MahtabProvider></StrictMode>
);

let root: ReturnType<typeof createRoot>;
const host = () => document.body.firstElementChild!;
const render = (options?: MahtabOptions) => act(async () => root.render(<App options={options} />));
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2027-02-20T17:42:30+06:00'));
  document.body.innerHTML = '<div></div>';
  root = createRoot(host());
  reminders.length = 0;
});
afterEach(async () => { await act(async () => root.unmount()); vi.useRealTimers(); });

it('renders placeholders on the server', () => {
  expect(renderToString(<App />)).toContain('loading');
});

it('ticks, reminds once under StrictMode, and leaves the calendar alone', async () => {
  await render();
  await wait(1000);
  expect(host().textContent).toContain('5:58 pm 0:15:');
  const before = calendarRenders;
  await wait(60_000);
  expect(calendarRenders).toBe(before);
  expect(reminders).toEqual(['Iftar in 15 minutes']);
});

it('follows option and location changes', async () => {
  await render();
  await render({ locale: 'bn' });
  await wait(100);
  expect(host().textContent).toContain('৫:৫৮ pm');
  await act(async () => void client!.setLocation('makkah'));
  expect(host().querySelector('b')!.textContent).toBe('2027-02-08 মক্কা');
});

it('stops its timer on unmount', async () => {
  await render();
  await act(async () => root.unmount());
  expect(vi.getTimerCount()).toBe(0);
  root = createRoot(host());
});
