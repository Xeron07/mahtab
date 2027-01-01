import { moonShape } from '../core/moon';
import { Html, html } from './html';

/** The moon as it looks on a given night of the lunar month, waxing from the right. */
export function moon(day: number, radius = 10): Html {
  const { path, waning } = moonShape(day, radius);
  const size = radius + 1;
  return html`<svg class="moon" viewBox="${-size} ${-size} ${size * 2} ${size * 2}" aria-hidden="true"><circle class="moon-dark" r="${radius}"/><path class="moon-lit" d="${path}" transform="${waning ? 'scale(-1 1)' : ''}"/></svg>`;
}

const line = (shapes: string): Html => new Html(`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${shapes}</svg>`);

/** Shapes other than `close` and `pin` come from Lucide (ISC licence, lucide.dev/license). */
export const icon = {
  close: html`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg>`,
  pin: html`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 18s6-5.2 6-10A6 6 0 0 0 4 8c0 4.8 6 10 6 10z"/><circle cx="10" cy="8" r="2"/></svg>`,
  moon: line('<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>'),
  sunset: line('<path d="M12 9V3"/><path d="m15 6-3 3-3-3"/><path d="M16 17a4 4 0 0 0-8 0"/><path d="m19.07 9.93-1.41 1.41"/><path d="M2 17h2"/><path d="M20 17h2"/><path d="M22 21H2"/><path d="m4.93 9.93 1.41 1.41"/>'),
  clock: line('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
  calendar: line('<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M8 13h.01"/><path d="M12 13h.01"/><path d="M16 13h.01"/><path d="M8 17h.01"/><path d="M12 17h.01"/><path d="M16 17h.01"/>'),
  fajr: line('<circle cx="12" cy="12" r="4"/><path d="M12 4h.01"/><path d="M20 12h.01"/><path d="M12 20h.01"/><path d="M4 12h.01"/><path d="M17.657 6.343h.01"/><path d="M17.657 17.657h.01"/><path d="M6.343 17.657h.01"/><path d="M6.343 6.343h.01"/>'),
  sunrise: line('<path d="M12 3v6"/><path d="M16 17a4 4 0 0 0-8 0"/><path d="m19.07 9.93-1.41 1.41"/><path d="M2 17h2"/><path d="M20 17h2"/><path d="M22 21H2"/><path d="m4.93 9.93 1.41 1.41"/><path d="m9 6 3-3 3 3"/>'),
  dhuhr: line('<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>'),
  asr: line('<path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M20 12h2"/><path d="m19.07 4.93-1.41 1.41"/><path d="M15.947 12.65a4 4 0 0 0-5.925-4.128"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6"/>'),
};

/** Point on the sky arc for `progress` 0–1, as percentages of the scene. `arc` draws the same ellipse. */
export function arcPoint(progress: number): { x: number; y: number } {
  const angle = Math.PI * (1 - Math.min(1, Math.max(0, progress)));
  return { x: 50 + 43 * Math.cos(angle), y: 76 - 57 * Math.sin(angle) };
}

export const arc = (name: string): Html =>
  html`<svg class="arc ${name}" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M7 76A43 57 0 0 1 93 76"/></svg>`;

export const cloud = html`<svg class="cloud" viewBox="0 0 120 40"><path d="M14 38a12 12 0 0 1 2-23 18 18 0 0 1 33-6 14 14 0 0 1 22 5 13 13 0 0 1 21 4 10 10 0 0 1 14 20z"/></svg>`;

const starPoints = [[6, 20, 1], [13, 9, 1.5], [19, 30, 1], [27, 14, 1], [34, 6, 1.5], [41, 22, 1], [55, 8, 1], [62, 20, 1.5], [69, 7, 1], [76, 27, 1], [82, 12, 1.5], [89, 24, 1], [95, 10, 1], [9, 44, 1], [91, 42, 1.5], [24, 46, 1]];
export const stars = html`<svg class="stars">${starPoints.map(([x, y, r]) => html`<circle cx="${x}%" cy="${y}%" r="${r}"/>`)}</svg>`;

/** Dome and two minarets standing on y=0. */
const mosque = 'M-58 0v-30h16v-10h12c0-22 16-30 30-44 14 14 30 22 30 44h12v10h16V0zM-1-84v-12h2v12zM-72 0v-78h-3v-5h4v-18l5-14 5 14v18h4v5h-3V0zM60 0v-78h-3v-5h4v-18l5-14 5 14v18h4v5h-3V0z';
const farTown = 'M0 0v-26h50v-14h40v10h36v-24c0-14 11-18 18-26 7 8 18 12 18 26v24h44v-18h34v-30h8l3-12 3 12h8v44h60v-20h42v12h58v-26h36v18h70v-14h44v22h60v-32c0-13 10-17 17-25 7 8 17 12 17 25v18h52v-24h9l3-13 3 13h9v28h58v-18h46v12h66v-22h40v16h54v14H1200V0z';
const nearTown = 'M0 0v-14h96v-12h54v8h88v-14h42v14h120V0zM660 0v-18h70v-12h64v8h92v-16h48v14h110v-12h50v20H1200V0z';
const town = html`<path class="far" d="${farTown}"/><g class="near"><path d="${nearTown}"/><path d="M380 0v-10h320V0z"/><path d="${mosque}" transform="translate(690 -4) scale(.8)"/><path d="${mosque}" transform="translate(300 0) scale(.5)"/><path d="${mosque}" transform="translate(1040 0) scale(.6)"/></g>`;

/** The city and its reflection in the river. */
export const city = html`<svg class="city" viewBox="0 0 1200 180" preserveAspectRatio="xMidYMax slice"><g transform="translate(0 130)">${town}<g transform="scale(1 -.8)" opacity=".35">${town}</g></g></svg>`;
