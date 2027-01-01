import { createMahtab, type MahtabClient } from '../core/client';
import type { MahtabOptions } from '../core/types';
import { MahtabCalendar, MahtabMiniCalendar } from './calendar';
import { MahtabCalendarButton, MahtabTimesButton } from './popup';
import { MahtabPrayers } from './prayers';
import { getClient, setClient } from './registry';
import { MahtabReminders } from './reminders';
import { MahtabTimes } from './times';

const elements = {
  'mahtab-calendar': MahtabCalendar,
  'mahtab-mini-calendar': MahtabMiniCalendar,
  'mahtab-times': MahtabTimes,
  'mahtab-prayers': MahtabPrayers,
  'mahtab-calendar-button': MahtabCalendarButton,
  'mahtab-times-button': MahtabTimesButton,
  'mahtab-reminders': MahtabReminders,
};

/** Registers the custom elements. Safe to call twice, and a no-op on the server. */
export function defineElements(): void {
  if (typeof customElements === 'undefined') return;
  for (const [name, element] of Object.entries(elements)) {
    if (!customElements.get(name)) customElements.define(name, element);
  }
}

/** One call to set everything up. Calling it again replaces the previous client. */
export function init(options: MahtabOptions = {}): MahtabClient {
  const client = setClient(createMahtab(options));
  defineElements();
  mountReminders();
  return client;
}

/** Adds the reminder host to the page, once. */
export function mountReminders(): void {
  if (typeof document === 'undefined') return;
  const mount = () => { if (!document.querySelector('mahtab-reminders')) document.body.append(document.createElement('mahtab-reminders')); };
  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount, { once: true });
}

function openOnce(name: 'mahtab-calendar-button' | 'mahtab-times-button', mini = false): void {
  defineElements();
  const popup = document.createElement(name) as MahtabCalendarButton;
  popup.setAttribute('headless', '');
  if (mini) popup.setAttribute('mini', '');
  document.body.append(popup);
  popup.open();
  popup.shadowRoot!.querySelector('dialog')!.addEventListener('close', () => popup.remove(), { once: true });
}

/** Open the popups from any button of your own. */
export const openCalendar = (options: { mini?: boolean } = {}): void => openOnce('mahtab-calendar-button', options.mini);
export const openTimes = (): void => openOnce('mahtab-times-button');

export { getClient, setClient };
export { MahtabCalendar, MahtabCalendarButton, MahtabMiniCalendar, MahtabPrayers, MahtabReminders, MahtabTimes, MahtabTimesButton };

declare global {
  interface HTMLElementTagNameMap {
    'mahtab-calendar': MahtabCalendar;
    'mahtab-mini-calendar': MahtabMiniCalendar;
    'mahtab-times': MahtabTimes;
    'mahtab-prayers': MahtabPrayers;
    'mahtab-calendar-button': MahtabCalendarButton;
    'mahtab-times-button': MahtabTimesButton;
    'mahtab-reminders': MahtabReminders;
  }
}
