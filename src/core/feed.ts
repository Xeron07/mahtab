import type { AnnouncedDates } from './types';
import type { Store } from './storage';

/**
 * The date file that every installed copy reads unless `ramadan` is configured otherwise.
 * It is baked into each release, so this address must keep working for years.
 * While it is null, nothing is requested.
 */
export const officialSource: string | null = 'https://xeron07.github.io/mahtab/ramadan.json';

const MINUTE = 60_000;
/** Around Ramadan an announcement should arrive quickly. The rest of the year once a day is plenty. */
const SEASON_MS = 15 * MINUTE;
const QUIET_MS = 24 * 60 * MINUTE;
/** Shortest gap, used after a failure and when a visitor returns to the page. */
const RETRY_MS = 5 * MINUTE;
const TIMEOUT_MS = 10_000;

/** `from` is the list of addresses the copy was read through, so a changed setting starts afresh. */
interface Saved { from: string; checkedAt: number; dates: AnnouncedDates }

/** Keeps the announced dates fresh. The last good copy is stored, so it also works offline. */
export class DateFeed {
  private saved: Saved | null;
  private tried = { from: '', at: -Infinity };
  private busy = false;

  constructor(private readonly store: Store, private readonly onChange: () => void) {
    this.saved = store.read<Saved>('dates');
  }

  /** What is known right now. Untrusted: `RamadanResolver` checks every entry. */
  dates(sources: string[]): AnnouncedDates {
    return sources.length && this.saved?.from === sources.join() ? this.saved.dates : {};
  }

  /** Cheap to call every second: it only makes a request when one is due. */
  poll(sources: string[], { inSeason, returning }: { inSeason: boolean; returning: boolean }): void {
    if (!sources.length || this.busy) return;
    const now = Date.now();
    const checkedAt = this.saved?.from === sources.join() ? this.saved.checkedAt : -Infinity;
    const gap = !inSeason ? QUIET_MS : returning ? RETRY_MS : SEASON_MS;
    // A device clock that was moved back must not silence the feed.
    const due = now - checkedAt >= gap || checkedAt > now;
    const waited = this.tried.from !== sources.join() || now - this.tried.at >= RETRY_MS;
    if (due && waited) void this.load(sources);
  }

  /** Reads the first address that answers. Resolves to whether one did; if not, the last good copy stays. */
  async load(sources: string[]): Promise<boolean> {
    this.busy = true;
    this.tried = { from: sources.join(), at: Date.now() };
    try {
      for (const source of sources) {
        const dates = await read(source);
        if (!dates) continue;
        const changed = JSON.stringify(dates) !== JSON.stringify(this.dates(sources));
        this.saved = { from: sources.join(), checkedAt: Date.now(), dates };
        this.store.write('dates', this.saved);
        if (changed) this.onChange();
        return true;
      }
      return false;
    } finally {
      this.busy = false;
    }
  }
}

/** Null when offline, blocked, too slow or malformed. */
async function read(source: string): Promise<AnnouncedDates | null> {
  const abort = new AbortController();
  // Some firewalls never answer instead of refusing.
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    // No cookies and no page address: the host learns nothing about the visitor's page.
    const response = await fetch(source, { cache: 'no-cache', credentials: 'omit', referrerPolicy: 'no-referrer', signal: abort.signal });
    if (!response.ok) return null;
    const dates: unknown = await response.json();
    return typeof dates === 'object' && dates !== null && !Array.isArray(dates) ? dates as AnnouncedDates : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
