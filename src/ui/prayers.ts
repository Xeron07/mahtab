import type { Snapshot, TimeName } from '../core/types';
import { icon } from './art';
import { MahtabElement } from './base';
import { html } from './html';
import { prayersCss } from './styles';

const order = { fajr: icon.fajr, sunrise: icon.sunrise, dhuhr: icon.dhuhr, asr: icon.asr, maghrib: icon.sunset, isha: icon.moon } satisfies Partial<Record<TimeName, unknown>>;

/** `<mahtab-prayers>`: today's prayer times, each in the light of its own hour, marking the current and next one. */
export class MahtabPrayers extends MahtabElement {
  protected readonly css = prayersCss;

  protected key({ today, currentPrayer, nextPrayer, location }: Snapshot): string {
    return [today.date, currentPrayer, nextPrayer.name, location.label, location.latitude].join();
  }

  protected template({ today, now, currentPrayer, nextPrayer, location }: Snapshot) {
    const { format } = this.client;
    const l = format.labels;
    return html`<section class="box" part="card" aria-label="${l.prayerTimes}">
      <h2>${l.prayerTimes}</h2><p class="sub">${location.label}, ${format.date(today.date, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <ul>${(Object.keys(order) as Array<keyof typeof order>).map((name) => {
        const at = today.times[name];
        const state = name === currentPrayer && at <= now ? 'current' : name === nextPrayer.name && +at === +nextPrayer.at ? 'next' : '';
        const badge = state === 'current' ? html`<span class="badge">${l.now}</span>` : state === 'next' ? html`<span class="badge num" data-text="count"></span>` : '';
        return html`<li class="${name} ${state}" ${state === 'current' ? html`aria-current="time"` : ''}><span class="scene" aria-hidden="true">${order[name]}</span>${order[name]}<span class="name">${l[name]}</span>${badge}<b class="num">${format.time(at)}</b></li>`;
      })}</ul>
    </section>`;
  }

  protected override update({ nextPrayer }: Snapshot): void {
    this.setText('count', this.client.format.duration(nextPrayer.remainingMs));
  }
}
