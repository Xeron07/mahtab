import type { Snapshot } from '../core/types';
import { icon } from './art';
import { MahtabElement } from './base';
import { html, type Html } from './html';
import { popupCss } from './styles';

/**
 * Button plus modal. The native `<dialog>` supplies focus trapping, Escape and the top layer.
 * Put anything inside the tag to replace the button's text.
 */
abstract class MahtabPopup extends MahtabElement {
  protected readonly css = popupCss;
  protected abstract readonly content: string;
  /** Class that sets the dialog's width; empty for the full size. */
  protected abstract readonly size: '' | 'small' | 'small mini';
  protected abstract heading(): string;
  protected abstract symbol(snapshot: Snapshot): Html;
  protected abstract label(snapshot: Snapshot): string;
  private dialog!: HTMLDialogElement;

  protected key(snapshot: Snapshot): string { return this.label(snapshot); }

  protected template(snapshot: Snapshot) {
    return html`<button class="btn" part="button" type="button" data-key="open" aria-haspopup="dialog">${this.symbol(snapshot)}<slot><span data-text="label">${this.label(snapshot)}</span></slot></button>`;
  }

  protected override mounted(): void {
    this.dialog = document.createElement('dialog');
    this.dialog.setAttribute('part', 'dialog');
    this.root.append(this.dialog);
    this.view.addEventListener('click', (event) => {
      // Slotted content lives outside the shadow tree, so look along the path instead of using closest().
      if (event.composedPath().some((node) => node instanceof Element && node.matches('.btn'))) this.open();
    });
    this.dialog.addEventListener('click', (event) => {
      if (event.target === this.dialog || (event.target as Element).closest('[data-close]')) this.close();
    });
    // The content is dropped on close, so a hidden popup costs nothing.
    this.dialog.addEventListener('close', () => this.dialog.replaceChildren());
  }

  open(): void {
    if (this.dialog.open) return;
    const { labels } = this.client.format;
    const title = this.heading();
    this.dialog.className = this.size;
    this.dialog.setAttribute('aria-label', title);
    this.dialog.innerHTML = html`<div class="frame"><div class="bar"><button class="icon-btn" type="button" data-close aria-label="${labels.close}">${icon.close}</button></div></div>`.value;
    const content = document.createElement(this.content) as MahtabElement;
    content.client = this.client;
    content.setAttribute('embedded', '');
    const theme = this.getAttribute('theme');
    if (theme) content.setAttribute('theme', theme);
    this.dialog.firstElementChild!.append(content);
    this.dialog.showModal();
  }

  close(): void { this.dialog.close(); }
}

/** `<mahtab-calendar-button>`: opens the calendar, or the compact one with the `mini` attribute. */
export class MahtabCalendarButton extends MahtabPopup {
  protected get content() { return this.hasAttribute('mini') ? 'mahtab-mini-calendar' : 'mahtab-calendar'; }
  protected get size() { return this.hasAttribute('mini') ? 'small mini' as const : '' as const; }
  protected heading(): string { return this.client.format.labels.calendar; }
  protected label(): string { return this.heading(); }
  protected symbol(): Html { return icon.calendar; }
}

/** `<mahtab-times-button>`: shows the next sehri or iftar time and opens the countdown. */
export class MahtabTimesButton extends MahtabPopup {
  protected readonly content = 'mahtab-times';
  protected readonly size = 'small';
  protected heading(): string { return `${this.client.format.labels.sehri} & ${this.client.format.labels.iftar}`; }
  protected symbol({ fasting }: Snapshot): Html { return fasting.next?.name === 'sehri' ? icon.moon : icon.sunset; }
  protected label({ fasting, season }: Snapshot): string {
    const { format } = this.client;
    const l = format.labels;
    if (fasting.next?.name === 'sehri') return `${l.sehriEnds} ${format.time(fasting.next.at)}`;
    const day = fasting.day ?? this.client.getDay(season.start);
    return fasting.phase === 'off' ? `${l.sehri} & ${l.iftar}` : `${l.iftarAt} ${format.time(day.iftar)}`;
  }
}
