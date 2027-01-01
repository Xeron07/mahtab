import { cities } from '../core/client';
import { anchor } from '../core/dates';
import { moonShape } from '../core/moon';
import type { CivilDate, DaySchedule, Snapshot } from '../core/types';
import { icon, moon } from './art';
import { MahtabElement } from './base';
import { html } from './html';
import { calendarCss, miniCalendarCss } from './styles';

/** Day selection and weekday layout shared by both calendar sizes. */
abstract class CalendarElement extends MahtabElement {
  private selected: CivilDate | null = null;

  protected key({ today, season, location }: Snapshot): string {
    return [today.date, season.start, season.days, location.label, location.latitude, location.source].join();
  }

  protected override mounted(): void {
    this.view.addEventListener('click', (event) => {
      const date = (event.target as Element).closest<HTMLElement>('[data-date]')?.dataset.date;
      if (!date) return;
      this.selected = date;
      this.refresh(true);
      this.dispatchEvent(new CustomEvent('mahtab-select', { detail: this.client.getDay(date), bubbles: true, composed: true }));
    });
  }

  /** The visitor's pick, else today, else the first fast. */
  protected chosen(days: DaySchedule[], today: DaySchedule): DaySchedule {
    return days.find(({ date }) => date === this.selected) ?? days.find(({ date }) => date === today.date) ?? days[0]!;
  }

  protected weekdays(style: 'short' | 'narrow'): string[] {
    const { weekStart } = this.client.getConfig();
    // 1 January 2023 was a Sunday.
    return Array.from({ length: 7 }, (_, index) => this.client.format.date(`2023-01-0${1 + ((weekStart + index) % 7)}`, { weekday: style }));
  }

  protected cellClass(day: DaySchedule, today: DaySchedule): string {
    const column = (anchor(day.date).getUTCDay() - this.client.getConfig().weekStart + 7) % 7 + 1;
    return [day.ramadanDay === 1 && `first col-${column}`, day.date === today.date && 'today', day.tentative && 'tentative'].filter(Boolean).join(' ');
  }

  protected cellLabel(day: DaySchedule): string {
    const { format } = this.client;
    const l = format.labels;
    const date = format.date(day.date, { weekday: 'long', day: 'numeric', month: 'long' });
    return `${l.day} ${format.number(day.ramadanDay!)}, ${date}. ${l.sehriEnds} ${format.time(day.sehriEnd)}, ${l.iftarAt} ${format.time(day.iftar)}${day.tentative ? `. ${l.tentativeDay}` : ''}`;
  }

  protected override rendered(): void {
    const first = this.view.querySelector<HTMLElement>('.first');
    const column = first && /col-(\d)/.exec(first.className)?.[1];
    if (first && column) first.style.gridColumnStart = column;
    // Moonlight follows the real phase.
    for (const night of this.view.querySelectorAll<HTMLElement>('[data-night]')) {
      night.style.setProperty('--lit', moonShape(Number(night.dataset.night)).illumination.toFixed(2));
    }
  }
}

/** `<mahtab-calendar>`: all of Ramadan with each night's moon, and every prayer for the chosen day. */
export class MahtabCalendar extends CalendarElement {
  protected readonly css = calendarCss;
  private status: 'idle' | 'locating' | 'failed' = 'idle';

  protected override mounted(): void {
    super.mounted();
    this.view.addEventListener('click', (event) => {
      if ((event.target as Element).closest('[data-key=locate]')) void this.locate();
    });
    this.view.addEventListener('change', (event) => {
      const { value } = event.target as HTMLSelectElement;
      this.status = 'idle';
      if (value) this.client.setLocation(value);
    });
  }

  protected template({ today }: Snapshot) {
    const { format } = this.client;
    const l = format.labels;
    const { season, days, location } = this.client.getCalendar();
    const chosen = this.chosen(days, today);
    const { locale } = this.client.getConfig();
    return html`<section class="cal" part="card" aria-label="${l.calendar}">
      <div class="night banner" data-night="${chosen.ramadanDay}">
      <header>
        <div><h2>${l.ramadan} ${format.number(season.hijriYear)}</h2>
          <p class="sub">${format.date(season.start, { day: 'numeric', month: 'long' })} – ${format.date(season.end, { day: 'numeric', month: 'long', year: 'numeric' })}<br>${l[season.status]}</p></div>
        <div class="place">
          <label class="sr" for="city">${l.location}</label>
          <select id="city" data-key="city">
            ${location.cityId ? '' : html`<option value="" selected>${location.label}</option>`}
            ${cities.map((city) => html`<option value="${city.id}" ${city.id === location.cityId ? html`selected` : ''}>${locale === 'bn' ? city.labelBn : city.label}</option>`)}
          </select>
          <button class="ghost" type="button" data-key="locate" ${this.status === 'locating' ? html`aria-busy="true"` : ''}>${icon.pin}${this.status === 'locating' ? l.locating : l.useMyLocation}</button>
          ${this.status === 'failed' ? html`<p class="error" role="alert">${l.locationFailed}</p>` : ''}
        </div>
      </header>
      ${this.detail(chosen)}
      </div>
      <div class="body">
      <div class="week" aria-hidden="true">${this.weekdays('short').map((name) => html`<span>${name}</span>`)}</div>
      <ol class="grid">${days.map((day) => this.cell(day, today, chosen))}</ol>
      <p class="key"><span class="sehri">${icon.moon}${l.sehriEnds}</span><span class="iftar">${icon.sunset}${l.iftarAt}</span>${season.lastDayTentative ? html`<span>${l.day} ${format.number(30)}: ${l.tentativeDay}</span>` : ''}</p>
      </div>
    </section>`;
  }

  private cell(day: DaySchedule, today: DaySchedule, chosen: DaySchedule) {
    const { format } = this.client;
    const l = format.labels;
    const isToday = day.date === today.date;
    return html`<li class="${this.cellClass(day, today)}"><button class="cell" type="button" data-key="${day.date}" data-date="${day.date}" aria-pressed="${day.date === chosen.date}" aria-label="${this.cellLabel(day)}">
      <span class="night strip" data-night="${day.ramadanDay}"><b class="num">${format.number(day.ramadanDay!)}</b><span class="g">${isToday ? l.today : format.date(day.date)}</span>${moon(day.ramadanDay!)}</span>
      <span class="info"><span class="date">${format.date(day.date, { weekday: 'short', day: 'numeric', month: 'short' })}${isToday ? html` · <b>${l.today}</b>` : ''}</span>
        <span class="t"><span class="sehri num">${icon.moon}${format.time(day.sehriEnd)}</span><span class="iftar num">${icon.sunset}${format.time(day.iftar)}</span></span></span></button></li>`;
  }

  private detail(day: DaySchedule) {
    const { format } = this.client;
    const l = format.labels;
    const row = (label: string, at: Date) => html`<div><dt>${label}</dt><dd class="num">${format.time(at)}</dd></div>`;
    return html`<div class="detail" aria-live="polite">
      <div class="chosen">${moon(day.ramadanDay!)}<div><h3>${l.day} ${format.number(day.ramadanDay!)}</h3>
        <p>${format.date(day.date, { weekday: 'long', day: 'numeric', month: 'long' })}</p>${day.tentative ? html`<p>${l.tentativeDay}</p>` : ''}</div></div>
      <dl class="main"><div class="sehri"><dt>${icon.moon}${l.sehriEnds}</dt><dd class="num">${format.time(day.sehriEnd)}</dd></div><div class="iftar"><dt>${icon.sunset}${l.iftarAt}</dt><dd class="num">${format.time(day.iftar)}</dd></div></dl>
      <dl class="all">${row(l.fajr, day.times.fajr)}${row(l.sunrise, day.times.sunrise)}${row(l.dhuhr, day.times.dhuhr)}${row(l.asr, day.times.asr)}${row(l.maghrib, day.times.maghrib)}${row(l.isha, day.times.isha)}</dl>
    </div>`;
  }

  private async locate(): Promise<void> {
    this.status = 'locating';
    this.refresh(true);
    try {
      await this.client.useDeviceLocation();
      this.status = 'idle';
    } catch {
      this.status = 'failed';
    }
    this.refresh(true);
  }
}

/** `<mahtab-mini-calendar>`: the month at a glance for sidebars and small popups. */
export class MahtabMiniCalendar extends CalendarElement {
  protected readonly css = miniCalendarCss;

  protected template({ today }: Snapshot) {
    const { format } = this.client;
    const l = format.labels;
    const { season, days, location } = this.client.getCalendar();
    const chosen = this.chosen(days, today);
    return html`<section class="mini" part="card" aria-label="${l.calendar}">
      <div class="night banner" data-night="${chosen.ramadanDay}">
        <header><h2>${l.ramadan} ${format.number(season.hijriYear)}</h2><p>${location.source === 'default' ? format.text('defaultLocation', { city: location.label }) : location.label}</p></header>
        <div aria-live="polite">
          <div class="chosen">${moon(chosen.ramadanDay!)}<div><h3>${l.day} ${format.number(chosen.ramadanDay!)}</h3><p>${format.date(chosen.date, { weekday: 'long', day: 'numeric', month: 'short' })}</p></div></div>
          <dl class="main"><div class="sehri"><dt>${l.sehriEnds}</dt><dd class="num">${format.time(chosen.sehriEnd)}</dd></div><div class="iftar"><dt>${l.iftarAt}</dt><dd class="num">${format.time(chosen.iftar)}</dd></div></dl>
        </div>
      </div>
      <div class="body">
        <div class="week" aria-hidden="true">${this.weekdays('narrow').map((name) => html`<span>${name}</span>`)}</div>
        <ol>${days.map((day) => html`<li class="${this.cellClass(day, today)}"><button class="day" type="button" data-key="${day.date}" data-date="${day.date}" aria-pressed="${day.date === chosen.date}" aria-label="${this.cellLabel(day)}">${moon(day.ramadanDay!)}<span class="num">${format.number(day.ramadanDay!)}</span></button></li>`)}</ol>
        ${chosen.tentative ? html`<p class="note">${l.tentativeDay}</p>` : season.status === 'expected' ? html`<p class="note">${l.expected}</p>` : ''}
      </div>
    </section>`;
  }
}
