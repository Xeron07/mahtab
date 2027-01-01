/** The live demo on the overview page. `{city}` and `{lang}` follow the visitor's choices. */
const setup = `import { init } from 'mahtab/ui';

init({ location: '{city}', locale: '{lang}' });`;
const react = (component, file, extra = '') => `import { MahtabProvider } from 'mahtab/react';
import { ${component} } from '@/components/${file}';

export default function Page() {
  return (
    <MahtabProvider options={{ location: '{city}', locale: '{lang}'${extra} }}>
      ${component.split(', ').map((name) => `<${name} />`).join('\n      ')}
    </MahtabProvider>
  );
}`;

export const views = [
  { id: 'countdown', title: 'Countdown', page: 'countdown', live: '<mahtab-times style="--mahtab-times-width:none"></mahtab-times>',
    code: { HTML: '<mahtab-times style="--mahtab-times-width: none"></mahtab-times>', JavaScript: setup, React: react('RamadanSky', 'ramadan-sky') } },
  { id: 'calendar', title: 'Calendar', page: 'calendar', live: '<mahtab-calendar></mahtab-calendar>',
    code: { HTML: '<mahtab-calendar></mahtab-calendar>', JavaScript: setup, React: react('RamadanCalendar', 'ramadan-calendar') } },
  { id: 'mini', title: 'Mini calendar', page: 'mini-calendar', live: '<mahtab-mini-calendar></mahtab-mini-calendar>',
    code: { HTML: '<mahtab-mini-calendar></mahtab-mini-calendar>', JavaScript: setup, React: react('RamadanMiniCalendar', 'ramadan-calendar') } },
  { id: 'prayers', title: 'Prayer times', page: 'prayer-times', live: '<mahtab-prayers></mahtab-prayers>',
    code: { HTML: '<mahtab-prayers></mahtab-prayers>', JavaScript: setup, React: react('PrayerTimes', 'prayer-times') } },
  { id: 'popups', title: 'Popups', page: 'popups', live: '<div class="row"><mahtab-calendar-button></mahtab-calendar-button><mahtab-times-button></mahtab-times-button></div>',
    code: { HTML: '<mahtab-calendar-button></mahtab-calendar-button>\n<mahtab-times-button></mahtab-times-button>', JavaScript: setup, React: react('RamadanCalendarButton, RamadanTimesButton', 'ramadan-dialogs') } },
  { id: 'reminders', title: 'Reminders', page: 'reminders', live: '<div class="row"><button class="button solid" type="button" data-preview="soft">Show a soft reminder</button><button class="button" type="button" data-preview="hard">Show a hard reminder</button></div>',
    code: { JavaScript: `import { init } from 'mahtab/ui';

init({
  location: '{city}',
  locale: '{lang}',
  reminders: {
    soft: { before: 15 },
    hard: { enabled: true, before: 5 },
  },
});`, React: react('RamadanReminders', 'ramadan-reminders', ', reminders: { soft: { before: 15 } }') } },
];

/** CSS variables of each palette. Shown as code and applied to the page. */
export const palettes = {
  moonlight: '',
  garden: `:root {
  --mahtab-accent: light-dark(#0b5d4b, #8fdcc6);
  --mahtab-on-accent: light-dark(#ffffff, #06382d);
  --mahtab-sehri: light-dark(#1d6a8a, #93d3ee);
  --mahtab-night: linear-gradient(135deg, #062c2b, #0d4a43 50%, #2b6b52);
  --mahtab-dusk: linear-gradient(135deg, #0b5d4b, #6f7d2e 50%, #b9822e);
  --mahtab-radius: 28px;
}`,
  ink: `:root {
  --mahtab-accent: light-dark(#18181b, #fafafa);
  --mahtab-on-accent: light-dark(#ffffff, #18181b);
  --mahtab-night: linear-gradient(135deg, #0a0a0b, #27272a);
  --mahtab-dusk: linear-gradient(135deg, #7c2d12, #c2410c);
  --mahtab-radius: 6px;
}`,
};
