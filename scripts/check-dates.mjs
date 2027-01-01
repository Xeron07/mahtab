// Checks dates/ramadan.json before it reaches every site. With --release, also that the package knows where to find it.
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const problems = [];
const dates = JSON.parse(await readFile(new URL('dates/ramadan.json', root), 'utf8'));
const hijri = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });
const zones = new Set([...Intl.supportedValuesOf('timeZone'), 'Asia/Kolkata', 'Asia/Calcutta', 'Asia/Kathmandu']);

for (const [year, places] of Object.entries(dates)) {
  for (const [zone, { start, days, ...rest }] of Object.entries(places)) {
    const where = `${year} ${zone}`;
    if (!zones.has(zone)) problems.push(`${where}: unknown time zone`);
    if (days !== undefined && days !== 29 && days !== 30) problems.push(`${where}: days must be 29 or 30`);
    if (Object.keys(rest).length) problems.push(`${where}: unknown field ${Object.keys(rest)}`);
    const noon = new Date(`${start}T12:00:00Z`);
    if (!/^\d{4}-\d\d-\d\d$/.test(start) || Number.isNaN(+noon) || noon.toISOString().slice(0, 10) !== start) {
      problems.push(`${where}: "${start}" is not a real YYYY-MM-DD date`);
      continue;
    }
    // Some day within two of the start must be 1 Ramadan in the calculated calendar.
    const near = [-2, -1, 0, 1, 2].some((shift) => {
      const parts = Object.fromEntries(hijri.formatToParts(+noon + shift * 86_400_000).map(({ type, value }) => [type, Number.parseInt(value, 10)]));
      return parts.year === Number(year) && parts.month === 9 && parts.day === 1;
    });
    if (!near) problems.push(`${where}: ${start} is more than two days from the calculated start`);
  }
}
if (process.argv.includes('--release') && /officialSource: string \| null = null/.test(await readFile(new URL('src/core/feed.ts', root), 'utf8'))) {
  problems.push('Set officialSource in src/core/feed.ts first, or installed copies will never receive announced dates.');
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('dates/ramadan.json is valid');
