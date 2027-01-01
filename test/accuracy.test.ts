import { describe, expect, it } from 'vitest';
import { createMahtab, cities } from '../src';
import { civilDate } from '../src/core/dates';

const make = (options = {}) => createMahtab({ location: 'dhaka', hour12: false, persist: false, now: () => new Date('2027-02-20T06:00:00Z'), ...options });

describe('Dhaka against the Islamic Foundation Bangladesh timetable', () => {
  // Rows as reported from the published 2026 and 2027 timetables by bdnews24, educatebd and Prothom Alo.
  it.each([
    ['2026-02-19', 1, '05:12', '05:15', '17:58'],
    ['2027-02-09', 1, '05:18', '05:21', '17:52'],
    ['2027-03-10', 30, '04:57', '05:00', '18:07'],
  ])('%s (day %i): sehri %s, fajr %s, iftar %s', (date, ramadanDay, sehri, fajr, iftar) => {
    const client = make();
    const day = client.getDay(date);
    const { format } = client;
    expect([day.ramadanDay, format.time(day.sehriEnd), format.time(day.times.fajr), format.time(day.iftar)]).toEqual([ramadanDay, sehri, fajr, iftar]);
  });
});

describe('Ramadan dates', () => {
  // First fasts actually observed in Bangladesh.
  it.each([[1445, '2024-03-12'], [1446, '2025-03-02'], [1447, '2026-02-19']])('%i AH began on %s in Bangladesh', (hijriYear, start) => {
    expect(make().getCalendar({ hijriYear }).season).toMatchObject({ start, status: 'expected', lastDayTentative: true });
  });

  it('is a day earlier in Saudi Arabia', () => {
    expect(make({ location: 'makkah' }).getCalendar({ hijriYear: 1447 }).season.start).toBe('2026-02-18');
  });

  it('uses the announced date for its own year only', () => {
    const client = make({ ramadan: { start: '2027-02-10', days: 29 } });
    const { season, days } = client.getCalendar();
    expect(season).toMatchObject({ hijriYear: 1448, start: '2027-02-10', end: '2027-03-10', status: 'confirmed', lastDayTentative: false });
    expect(days).toHaveLength(29);
    expect(client.getDay('2027-02-09').ramadanDay).toBeNull();
    expect(client.getDay('2027-03-11').ramadanDay).toBeNull();
    expect(client.getCalendar({ hijriYear: 1449 }).season.status).toBe('expected');
  });

  it('marks day 30 as tentative until the length is known', () => {
    const { days } = make().getCalendar();
    expect(days.map((day) => day.tentative)).toEqual([...Array(29).fill(false), true]);
  });

  it('adds the Ramadan Isha delay for Umm al-Qura', () => {
    const client = make({ location: 'makkah' });
    const gap = (date: string) => { const { times } = client.getDay(date); return Math.round((+times.isha - +times.maghrib) / 60_000); };
    expect(gap('2027-02-15')).toBe(120);
    expect(gap('2027-04-15')).toBe(90);
  });
});

describe('every city, every day of 2027', () => {
  it.each(cities.map((city) => [city.id, city.timeZone] as const))('%s is ordered, dated correctly and on whole minutes', (location, timeZone) => {
    const client = make({ location });
    for (let index = 0; index < 365; index++) {
      const date = new Date(Date.UTC(2027, 0, 1 + index, 12)).toISOString().slice(0, 10);
      const { times, sehriEnd, iftar } = client.getDay(date);
      const order = [sehriEnd, times.fajr, times.sunrise, times.dhuhr, times.asr, times.maghrib, times.isha].map(Number);
      expect(order, date).toEqual([...order].sort((a, b) => a - b));
      expect(new Set(order).size, date).toBe(7);
      expect(order.every((time) => time % 60_000 === 0)).toBe(true);
      expect(+iftar).toBe(+times.maghrib);
      for (const time of [sehriEnd, times.fajr, times.dhuhr, times.maghrib]) expect(civilDate(time, timeZone)).toBe(date);
    }
  });
});

it('gives the same answer whatever zone the machine is in', () => {
  const original = process.env.TZ;
  const results = ['UTC', 'Pacific/Auckland', 'America/Los_Angeles', 'Asia/Dhaka'].map((zone) => {
    process.env.TZ = zone;
    return make().getDay('2027-02-20').iftar.toISOString();
  });
  process.env.TZ = original;
  expect(new Set(results).size).toBe(1);
});
