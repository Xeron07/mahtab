import { chime, notify } from '../browser/alerts';
import type { MahtabClient } from '../core/client';
import type { Reminder } from '../core/types';
import { icon, moon } from './art';
import { MahtabElement } from './base';
import { html, type Html } from './html';
import { remindersCss } from './styles';

const TOAST_MS = 20_000;

/** `<mahtab-reminders>`: soft reminders as toasts, hard ones as a modal. `init()` adds it for you. */
export class MahtabReminders extends MahtabElement {
  protected readonly css = remindersCss;
  private toasts!: HTMLElement;
  private dialog!: HTMLDialogElement;

  protected key(): string { return ''; }
  protected template(): Html { return html``; }

  protected override mounted(): void {
    this.toasts = document.createElement('div');
    this.toasts.className = 'toasts';
    this.toasts.setAttribute('role', 'status');
    this.dialog = document.createElement('dialog');
    this.dialog.setAttribute('role', 'alertdialog');
    this.root.append(this.toasts, this.dialog);
    this.root.addEventListener('click', (event) => {
      const target = event.target as Element;
      if (target.closest('[data-confirm]')) this.dialog.close();
      else if (target.closest('[data-dismiss]')) target.closest('.toast')?.remove();
    });
  }

  protected override bindClient(client: MahtabClient) {
    return [client.on('reminder', (reminder) => this.show(reminder))];
  }

  private show(reminder: Reminder): void {
    const { reminders } = this.client.getConfig();
    const channel = reminders[reminder.level];
    const words = this.client.describeReminder(reminder);
    if (channel.notification && !reminder.preview) notify(words.title, words.detail, reminder.id);
    if (!reminders.ui) return;
    if (channel.sound) chime();
    if (reminder.level === 'hard') this.interrupt(reminder, words);
    else this.toast(reminder, words);
  }

  private toast({ id, day }: Reminder, { title, detail }: { title: string; detail: string }): void {
    this.toasts.querySelector(`[data-id="${CSS.escape(id)}"]`)?.remove();
    const holder = document.createElement('template');
    holder.innerHTML = html`<div class="toast" part="toast" data-id="${id}"><span class="night patch">${moon(day.ramadanDay ?? 4)}</span><div><p>${title}</p><p>${detail}</p></div><button class="icon-btn" type="button" data-dismiss aria-label="${this.client.format.labels.dismiss}">${icon.close}</button></div>`.value;
    const toast = holder.content.firstElementChild!;
    this.toasts.append(toast);
    // Leave it up while it is being read or used.
    const expire = () => (toast.matches(':hover, :focus-within') ? setTimeout(expire, 3000) : toast.remove());
    setTimeout(expire, TOAST_MS);
  }

  private interrupt({ event, day }: Reminder, { title, detail }: { title: string; detail: string }): void {
    const tone = event === 'sehri' || event === 'iftar' ? event : 'prayer';
    this.dialog.innerHTML = html`<div class="alarm ${tone}" part="alarm">${moon(day.ramadanDay ?? 4, 20)}<h2 id="title">${title}</h2><p>${detail}</p><button type="button" data-confirm autofocus>${this.client.format.labels.gotIt}</button></div>`.value;
    this.dialog.setAttribute('aria-labelledby', 'title');
    if (!this.dialog.open) this.dialog.showModal();
  }
}
