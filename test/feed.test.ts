// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMahtab, type MahtabClient, type MahtabOptions } from '../src';

const source = 'https://dates.test/ramadan.json';
const clients: MahtabClient[] = [];
let file: unknown;
let blocked: 'refused' | 'silent' | null = null;
const request = vi.fn(async (url: string, init?: RequestInit) => {
  if (blocked && url === source) {
    if (blocked === 'refused') throw new TypeError('blocked');
    await new Promise((_, reject) => init!.signal!.addEventListener('abort', () => reject(new Error('aborted'))));
  }
  if (file === undefined) throw new TypeError('offline');
  return new Response(JSON.stringify(file));
});
const announce = (start: string, days?: number, zone = 'Asia/Dhaka') => { file = { 1448: { [zone]: { start, days } } }; };
const minutes = (count: number) => vi.advanceTimersByTimeAsync(count * 60_000);
const season = (client: MahtabClient) => { const { start, days, status } = client.getCalendar().season; return `${start} ${days} ${status}`; };

async function open(at: string, options: MahtabOptions = {}) {
  vi.setSystemTime(new Date(`${at}+06:00`));
  const client = createMahtab({ location: 'dhaka', ramadan: { source }, ...options });
  clients.push(client);
  await vi.advanceTimersByTimeAsync(1500);
  return client;
}

beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); file = {}; blocked = null; request.mockClear(); vi.stubGlobal('fetch', request); });
afterEach(() => { for (const client of clients.splice(0)) client.destroy(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('announced dates', () => {
  it('reach a page that was already open', async () => {
    const client = await open('2027-02-08T18:40:00');
    expect(season(client)).toBe('2027-02-09 30 expected');
    expect(client.getSnapshot().fasting.phase).toBe('sehri');
    const changed = vi.fn();
    client.on('configchange', changed);
    announce('2027-02-10');
    await minutes(16);
    expect(season(client)).toBe('2027-02-10 30 confirmed');
    expect(client.getSnapshot().fasting.phase).toBe('off');
    await minutes(60);
    expect(changed).toHaveBeenCalledTimes(1);
  });

  it('end the month on the 29th when the Eid moon is seen', async () => {
    announce('2027-02-09');
    const client = await open('2027-03-09T18:30:00');
    expect(client.getSnapshot().fasting.phase).toBe('sehri');
    announce('2027-02-09', 29);
    await minutes(16);
    expect(client.getSnapshot().fasting.phase).toBe('off');
  });

  it('are remembered for a visitor who is offline', async () => {
    announce('2027-02-10', 30);
    (await open('2027-02-08T20:00:00')).destroy();
    file = undefined;
    expect(season(await open('2027-02-15T20:00:00'))).toBe('2027-02-10 30 confirmed');
  });

  it('apply only to their own country', async () => {
    announce('2027-02-10');
    const client = await open('2027-02-08T20:00:00');
    client.setLocation({ latitude: 24.71, longitude: 46.68, timeZone: 'Asia/Riyadh' });
    expect(client.getCalendar().season.status).toBe('expected');
  });

  it.each([['2027-02-20', undefined], ['2026-02-09', undefined], ['soon', undefined], ['2027-02-31', undefined]])('ignore an impossible start: %s', async (start, days) => {
    announce(start, days);
    expect(season(await open('2027-02-08T20:00:00'))).toBe('2027-02-09 30 expected');
  });

  it.each([null, [], 'text', { 1448: null }, { 1448: { 'Asia/Dhaka': 5 } }])('survive a broken file: %j', async (broken) => {
    file = broken;
    expect(season(await open('2027-02-08T20:00:00'))).toBe('2027-02-09 30 expected');
  });

  it('are checked once a day outside the season, without cookies or a referrer', async () => {
    await open('2026-12-01T12:00:00');
    await minutes(180);
    expect(request).toHaveBeenCalledTimes(1);
    expect(request.mock.calls[0]![1]).toMatchObject({ credentials: 'omit', referrerPolicy: 'no-referrer' });
  });

  it('are never requested in manual mode', async () => {
    announce('2027-02-10');
    const client = await open('2027-02-08T20:00:00', { ramadan: { update: 'manual', source, start: '2027-02-09', days: 29 } });
    expect(season(client)).toBe('2027-02-09 29 confirmed');
    expect(await client.refreshDates()).toBe(false);
    expect(request).not.toHaveBeenCalled();
    client.configure({ ramadan: { update: 'live' } });
    await minutes(1);
    expect(season(client)).toBe('2027-02-10 30 confirmed');
  });

  it('fall back to the built-in start while blocked, and replace it once reachable', async () => {
    blocked = 'refused';
    announce('2027-02-10');
    const client = await open('2027-02-08T20:00:00', { ramadan: { source, start: '2027-02-09' } });
    expect(season(client)).toBe('2027-02-09 30 confirmed');
    blocked = null;
    await minutes(6);
    expect(season(client)).toBe('2027-02-10 30 confirmed');
  });

  it.each(['refused', 'silent'] as const)('come from the next address when the first is %s', async (how) => {
    blocked = how;
    announce('2027-02-10');
    const client = await open('2027-02-08T20:00:00', { ramadan: { source: [source, '/ramadan.json'] } });
    await minutes(1);
    expect(season(client)).toBe('2027-02-10 30 confirmed');
    expect(request.mock.calls.map(([url]) => url)).toEqual([source, '/ramadan.json']);
  });
});
