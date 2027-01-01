import type { MahtabClient } from '../core/client';
import type { Snapshot } from '../core/types';
import type { Html } from './html';
import { getClient, hasClient, onClientChange } from './registry';
import { base } from './styles';

/** Lets the module be imported during server rendering, where HTMLElement does not exist. */
const Element = (globalThis.HTMLElement ?? class {}) as typeof HTMLElement;

/**
 * Template Method base for all elements. Markup is rebuilt only when `key()` changes;
 * the once-a-second `update()` touches text nodes, so focus and scroll are never lost.
 */
export abstract class MahtabElement extends Element {
  static observedAttributes = ['theme'];

  protected root!: ShadowRoot;
  private own: MahtabClient | null = null;
  private bound: MahtabClient | null = null;
  private cleanups: Array<() => void> = [];
  private lastKey: string | null = null;

  protected abstract readonly css: string;
  protected abstract key(snapshot: Snapshot): string;
  protected abstract template(snapshot: Snapshot): Html;
  protected update(_snapshot: Snapshot): void {}
  /** Runs after each rebuild. Set computed styles here: inline ones would break a strict style-src policy. */
  protected rendered(): void {}
  protected mounted(): void {}
  protected bindClient(_client: MahtabClient): Array<() => void> { return []; }

  /** Give one element its own client, e.g. to show two cities side by side. */
  get client(): MahtabClient { return this.own ?? getClient(); }
  set client(client: MahtabClient) {
    this.own = client;
    if (this.isConnected) this.bind();
  }

  connectedCallback(): void {
    if (!this.root) {
      this.root = this.attachShadow({ mode: 'open' });
      this.applyStyles();
      this.mounted();
    }
    const bindSoon = () => { if (this.isConnected) this.bind(); };
    const stopWatching = onClientChange(bindSoon);
    this.disconnectors.push(stopWatching);
    if (this.own || hasClient()) this.bind();
    // Give a later init() on the page the chance to run before defaults are used.
    else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindSoon, { once: true });
    else queueMicrotask(bindSoon);
  }

  disconnectedCallback(): void {
    this.unbind();
    for (const stop of this.disconnectors.splice(0)) stop();
  }

  attributeChangedCallback(): void {
    if (this.bound) this.refresh(true);
  }

  protected refresh(force = false): void {
    const { client } = this;
    this.dataset.mode = this.getAttribute('theme') ?? client.getConfig().theme;
    const snapshot = client.getSnapshot();
    const key = this.key(snapshot);
    if (force || key !== this.lastKey) {
      this.lastKey = key;
      const focused = this.root.activeElement?.getAttribute('data-key');
      this.view.innerHTML = this.template(snapshot).value;
      if (focused) this.view.querySelector<HTMLElement>(`[data-key="${focused}"]`)?.focus();
      this.rendered();
    }
    this.update(snapshot);
  }

  protected setText(name: string, text: string): void {
    const node = this.view.querySelector(`[data-text="${name}"]`);
    if (node && node.textContent !== text) node.textContent = text;
  }

  protected view!: HTMLElement;
  private readonly disconnectors: Array<() => void> = [];

  private bind(): void {
    const { client } = this;
    if (client === this.bound) return;
    this.unbind();
    this.bound = client;
    this.cleanups = [client.on('tick', () => this.refresh()), client.on('configchange', () => this.refresh(true)), ...this.bindClient(client)];
    this.refresh(true);
  }

  private unbind(): void {
    for (const cleanup of this.cleanups.splice(0)) cleanup();
    this.bound = null;
  }

  private applyStyles(): void {
    const css = base + this.css;
    this.view = document.createElement('div');
    this.view.setAttribute('part', 'view');
    // Constructed sheets also work under a strict style-src policy.
    if ('adoptedStyleSheets' in Document.prototype && 'replaceSync' in CSSStyleSheet.prototype) {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(css);
      this.root.adoptedStyleSheets = [sheet];
    } else {
      const style = document.createElement('style');
      style.textContent = css;
      this.root.append(style);
    }
    this.root.append(this.view);
  }
}
