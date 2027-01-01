import { skyState } from '../core/sky';
import type { Snapshot } from '../core/types';
import { arc, arcPoint, city, cloud, icon, moon, stars } from './art';
import { MahtabElement } from './base';
import { html, type Html } from './html';
import { timesCss } from './styles';

/** `<mahtab-times>`: countdown to iftar or the end of sehri, under the sky of that moment. */
export class MahtabTimes extends MahtabElement {
  protected readonly css = timesCss;
  /** Where the sun or moon is drawn, which trails `target` during a sweep. */
  private orb = { value: 0, target: 0, daylight: true, frame: 0 };

  protected key(snapshot: Snapshot): string {
    const { today, fasting, nextPrayer, location, season, daysUntilRamadan } = snapshot;
    return [today.date, fasting.phase, fasting.day?.date, nextPrayer.name, location.label, location.latitude, season.status, daysUntilRamadan, skyState(snapshot).mood, skyState(snapshot).daylight].join();
  }

  protected template(snapshot: Snapshot) {
    const { format } = this.client;
    const { fasting, location, season, daysUntilRamadan, nextPrayer, today } = snapshot;
    const l = format.labels;
    const off = fasting.phase === 'off';
    const day = fasting.day ?? this.client.getDay(season.start);
    const name = l[nextPrayer.name];
    const inSeason = daysUntilRamadan === 0;
    const headline = off
      ? inSeason ? l.ramadan : daysUntilRamadan === 1 ? l.startsTomorrow : format.text('startsInDays', { n: format.number(daysUntilRamadan) })
      : `${l.ramadan} ${format.number(day.ramadanDay!)}`;
    const { mood: sky, daylight } = skyState(snapshot);
    const place = location.source === 'default' ? format.text('defaultLocation', { city: location.label }) : location.label;
    const event = (shape: Html, label: string, at: Date, tone = '') => html`<div class="${tone}"><dt>${shape}${label}</dt><dd class="num">${format.time(at)}</dd></div>`;
    return html`<section class="card" part="card" aria-label="${l.sehri}, ${l.iftar}">
      <div class="sky ${sky}" part="sky">
        <div class="scene" aria-hidden="true">
          ${sky === 'night' || sky === 'dawn' ? stars : html`${cloud}${cloud}`}
          <div class="land">
            ${arc('path')}${arc('path done')}<div class="glow"></div>
            <div class="orb">${daylight ? html`<i class="halo"></i><i class="sun"></i>` : moon(off ? 4 : day.ramadanDay!)}</div>
            <div class="water"></div>${city}<div class="shimmer">${[36, 22, 46, 16, 54, 28, 64, 20, 40].map(() => html`<i></i>`)}</div>
          </div>
          <div class="gloss"></div><div class="sheen"></div>
        </div>
        <div class="land">
          <div class="head"><p>${headline}</p><p>${place}<span>${format.date(today.date, { weekday: 'short', day: 'numeric', month: 'long' })}</span></p></div>
          <div class="count" role="timer"><p>${off ? format.text('prayerIn', { name }) : fasting.phase === 'sehri' ? l.sehriEndsIn : l.iftarIn}</p><p class="big num"><span class="sr" data-text="count"></span><span aria-hidden="true" class="digits"></span></p></div>
        </div>
        <div class="dock">
          <dl>${event(icon.moon, l.sehriEnds, day.sehriEnd, 'sehri')}${event(icon.sunset, l.iftarAt, day.iftar, 'iftar')}${off ? '' : event(icon.clock, name, nextPrayer.at)}</dl>
          ${off ? html`<p>${format.text('firstFast', { date: format.date(season.start) })}. ${l[season.status]}</p>` : ''}
        </div>
      </div>
    </section>`;
  }

  protected override rendered(): void { this.place(this.orb.value); }

  protected override update(snapshot: Snapshot): void {
    const { fasting, nextPrayer } = snapshot;
    const text = this.client.format.duration((fasting.next ?? nextPrayer).remainingMs);
    this.setText('count', text);
    this.tick(text);
    const { progress, daylight } = skyState(snapshot);
    this.sweep(progress, daylight);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stop();
  }

  /** Swaps only the digits that changed, so only those move. Seconds are set smaller. */
  private tick(text: string): void {
    const box = this.view.querySelector('.digits')!;
    const seconds = text.lastIndexOf(':');
    const chars = [...text].map((char, index) => (index === seconds ? '' : char));
    const same = box.childElementCount === chars.length;
    if (!same) box.replaceChildren(...chars.map(() => document.createElement('span')));
    chars.forEach((char, index) => {
      const old = box.children[index]!;
      if (same && old.textContent === char) return;
      const digit = document.createElement('span');
      digit.textContent = char;
      digit.className = index === seconds ? 'gap' : index > seconds ? 'sec' : '';
      old.replaceWith(digit);
    });
  }

  private place(value: number): void {
    this.orb.value = value;
    const { x, y } = arcPoint(value);
    const sky = this.view.querySelector<HTMLElement>('.sky');
    sky?.style.setProperty('--x', `${x.toFixed(2)}%`);
    sky?.style.setProperty('--y', `${y.toFixed(2)}%`);
  }

  private stop(): void {
    cancelAnimationFrame(this.orb.frame);
    this.orb.frame = 0;
  }

  /** The first paint and any jump in time glide into place; the once-a-second step is applied directly. */
  private sweep(progress: number, daylight: boolean): void {
    const { orb } = this;
    orb.target = progress;
    if (orb.daylight !== daylight) {
      // A new body rises: start again from the horizon.
      orb.daylight = daylight;
      this.stop();
      this.place(0);
    }
    if (orb.frame) return;
    if (Math.abs(progress - orb.value) < 0.01 || matchMedia('(prefers-reduced-motion: reduce)').matches) return this.place(progress);
    const from = orb.value;
    let start: number | undefined;
    const step = (time: number) => {
      start ??= time;
      const t = Math.min(1, (time - start) / 2200);
      this.place(from + (orb.target - from) * (1 - (1 - t) ** 3));
      orb.frame = t < 1 ? requestAnimationFrame(step) : 0;
    };
    orb.frame = requestAnimationFrame(step);
  }
}
