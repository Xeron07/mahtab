// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMahtab, type MahtabClient, type MahtabOptions, type Reminder } from '../src';

/** Dhaka is UTC+6 all year. */
const dhaka = (text: string) => new Date(`${text}+06:00`);
let client: MahtabClient | undefined;
const seen: Reminder[] = [];

async function open(at: string, options: MahtabOptions = {}) {
  vi.setSystemTime(dhaka(at));
  client = createMahtab({ location: 'dhaka', ...options });
  client.on('reminder', (reminder) => seen.push(reminder));
  await client.ready;
  await vi.advanceTimersByTimeAsync(1500);
  return client;
}
const summary = () => seen.map(({ level, event, minutesBefore }) => `${level} ${event} ${minutesBefore}`);

beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); seen.length = 0; });
afterEach(() => { client?.destroy(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('snapshot', () => {
  it('counts to the end of sehri, then to iftar, then to the next sehri', async () => {
    const phases: string[] = [];
    const mahtab = await open('2027-02-20T05:10:00');
    mahtab.on('phasechange', ({ fasting }) => phases.push(`${fasting.phase} ${fasting.next?.name}`));
    expect(mahtab.getSnapshot().fasting).toMatchObject({ phase: 'sehri', day: { ramadanDay: 12 } });
    await vi.advanceTimersByTimeAsync(3 * 60_000);
    expect(mahtab.getSnapshot().fasting.next?.name).toBe('iftar');
    vi.setSystemTime(dhaka('2027-02-20T17:57:59'));
    await vi.advanceTimersByTimeAsync(2000);
    expect(phases).toEqual(['fasting iftar', 'sehri sehri']);
    expect(mahtab.getSnapshot().fasting.day?.ramadanDay).toBe(13);
  });

  it('starts on the eve of Ramadan at sunset and stops after the last iftar', async () => {
    const mahtab = await open('2027-02-08T12:00:00');
    expect(mahtab.getSnapshot()).toMatchObject({ daysUntilRamadan: 1, fasting: { phase: 'off' } });
    for (const [at, phase] of [['2027-02-08T18:30:00', 'sehri'], ['2027-03-10T17:00:00', 'fasting'], ['2027-03-10T18:30:00', 'off']] as const) {
      vi.setSystemTime(dhaka(at));
      await vi.advanceTimersByTimeAsync(1100);
      expect(mahtab.getSnapshot().fasting.phase, at).toBe(phase);
    }
  });

  it('names no current prayer between sunrise and Dhuhr', async () => {
    const mahtab = await open('2027-02-20T09:00:00');
    expect(mahtab.getSnapshot()).toMatchObject({ currentPrayer: null, nextPrayer: { name: 'dhuhr' } });
  });
});

describe('reminders', () => {
  it('sends one soft reminder 15 minutes before by default, and no hard one', async () => {
    await open('2027-02-20T17:40:00');
    await vi.advanceTimersByTimeAsync(17 * 60_000);
    expect(summary()).toEqual(['soft iftar 15']);
  });

  it('sends hard reminders once enabled', async () => {
    await open('2027-02-20T17:40:00', { reminders: { soft: { before: 10 }, hard: { enabled: true, before: 5 } } });
    await vi.advanceTimersByTimeAsync(17 * 60_000);
    expect(summary()).toEqual(['soft iftar 10', 'hard iftar 5']);
  });

  it('gives a late visitor one reminder with the true time left', async () => {
    await open('2027-02-20T17:55:00', { reminders: { soft: { before: [30, 10] } } });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(summary()).toEqual(['soft iftar 10']);
    expect(Math.ceil(seen[0]!.remainingMs / 60_000)).toBe(3);
  });

  it('does not repeat after a reload', async () => {
    (await open('2027-02-20T17:50:00')).destroy();
    await open('2027-02-20T17:51:00');
    expect(summary()).toEqual(['soft iftar 15']);
  });

  it('supports a lead time per event', async () => {
    await open('2027-02-20T04:30:00', { reminders: { soft: { before: { sehri: 45, dhuhr: 0 } } } });
    vi.setSystemTime(dhaka('2027-02-20T12:14:01'));
    await vi.advanceTimersByTimeAsync(1100);
    vi.setSystemTime(dhaka('2027-02-20T17:50:00'));
    await vi.advanceTimersByTimeAsync(1100);
    expect(summary()).toEqual(['soft sehri 45', 'soft dhuhr 0']);
  });

  it('reminds for Maghrib, not iftar, outside Ramadan', async () => {
    await open('2027-01-10T17:20:00');
    await vi.advanceTimersByTimeAsync(5 * 60_000);
    expect(summary()).toEqual(['soft maghrib 15']);
  });
});

describe('location', () => {
  const geolocate = (state: string, coords?: object) => {
    const getCurrentPosition = vi.fn((ok, fail) => (coords ? ok({ coords }) : fail({ code: 1, PERMISSION_DENIED: 1, message: 'denied' })));
    vi.stubGlobal('navigator', { geolocation: { getCurrentPosition }, permissions: { query: async () => ({ state }) } });
    return getCurrentPosition;
  };

  it('falls back to Dhaka and says so, without prompting', async () => {
    const ask = geolocate('prompt');
    const mahtab = await open('2027-02-20T12:00:00', { location: 'auto' });
    expect(mahtab.getLocation()).toMatchObject({ cityId: 'dhaka', source: 'default' });
    expect(ask).not.toHaveBeenCalled();
  });

  it('uses the device when already allowed', async () => {
    geolocate('granted', { latitude: 24.9, longitude: 91.87 });
    const mahtab = await open('2027-02-20T12:00:00', { location: 'auto' });
    expect(mahtab.getLocation()).toMatchObject({ source: 'device', label: 'Near Sylhet' });
  });

  it('keeps the old location when refused', async () => {
    geolocate('prompt');
    const mahtab = await open('2027-02-20T12:00:00', { location: 'auto' });
    await expect(mahtab.useDeviceLocation()).rejects.toMatchObject({ code: 'LOCATION_DENIED' });
    expect(mahtab.getLocation().cityId).toBe('dhaka');
  });

  it('remembers a chosen city', async () => {
    (await open('2027-02-20T12:00:00', { location: 'auto' })).setLocation('sylhet');
    client!.destroy();
    expect((await open('2027-02-20T12:00:00', { location: 'auto' })).getLocation()).toMatchObject({ cityId: 'sylhet', source: 'saved' });
  });
});

it.each([
  [{ location: 'atlantis' }, /Unknown city/],
  [{ location: { latitude: 23.8, longitude: 90.4, timeZone: 'Dhaka' } }, /IANA/],
  [{ ramadan: { start: '2027-02-30' } }, /not a real date/],
  [{ reminders: { soft: { before: -5 } } }, /0 to 180/],
] as [MahtabOptions, RegExp][])('rejects bad config %o', (options, message) => {
  expect(() => createMahtab(options)).toThrow(message);
});

it('speaks Bangla', async () => {
  const { format, getDay } = await open('2027-02-20T12:00:00', { locale: 'bn' });
  expect(format.time(getDay.call(client, '2027-02-09').iftar)).toBe('৫:৫২ pm');
  expect(format.duration(3_661_000)).toBe('১:০১:০১');
});
