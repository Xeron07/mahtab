import { defaults, resolveConfig } from './config';
import { addDays, civilDate, daysBetween } from './dates';
import { Emitter } from './emitter';
import { DateFeed, officialSource } from './feed';
import { Formatter } from './i18n';
import { cities, initialLocation, nearestCity, readDevicePosition, refreshFromDevice, saveLocation, toLocation } from './location';
import { calculateDay } from './prayer-engine';
import { RamadanResolver } from './ramadan';
import { regionFor } from './regions';
import { dueReminders, eventTime, ReminderLog } from './reminders';
import { createStore, type Store } from './storage';
import type {
  ActiveLocation, CalculationSettings, CivilDate, DaySchedule, FastingState, FastName, MahtabConfig, MahtabEvents, MahtabOptions,
  Place, PrayerName, RamadanCalendar, Reminder, ReminderEvent, ReminderLevel, Snapshot, Upcoming,
} from './types';

const prayerNames = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const satisfies readonly PrayerName[];

/**
 * Facade over the engine. Holds no DOM code, so it runs in any framework, a worker or on a server.
 */
export class MahtabClient {
  /** Resolves once a permitted device location has been read, or immediately when none is needed. */
  readonly ready: Promise<void>;

  private config: MahtabConfig;
  private location: ActiveLocation;
  private calculation!: CalculationSettings;
  private ramadan!: RamadanResolver;
  private formatter!: Formatter;
  private snapshot: Snapshot | null = null;
  private readonly store: Store;
  private readonly feed: DateFeed;
  private readonly log: ReminderLog;
  private readonly emitter = new Emitter<MahtabEvents>();
  private readonly days = new Map<CivilDate, DaySchedule>();
  private timer: ReturnType<typeof setTimeout> | null = null;
  private settled = false;
  private destroyed = false;
  /** Bumped by every explicit location change, so a slow lookup cannot overwrite a newer choice. */
  private locationTurn = 0;

  constructor(options: MahtabOptions = {}) {
    this.config = resolveConfig(defaults, options);
    this.store = createStore(this.config.persist);
    this.feed = new DateFeed(this.store, () => this.datesChanged());
    this.log = new ReminderLog(this.store, () => this.location.timeZone);
    this.location = this.named(initialLocation(this.config, this.store));
    this.rebuild();
    this.ready = this.settle();
    if (typeof window !== 'undefined') this.start();
  }

  // ---- Reading data ----

  /** Everything about this moment. The same object is returned until the next tick. */
  getSnapshot = (): Snapshot => {
    if (!this.snapshot || (!this.timer && !this.destroyed)) this.snapshot = this.takeSnapshot();
    return this.snapshot;
  };

  /** Prayer, sehri and iftar times for a day (`YYYY-MM-DD`); today at the location by default. */
  getDay(date: CivilDate = this.today()): DaySchedule {
    let day = this.days.get(date);
    if (!day) {
      const ramadan = this.ramadan.dayOf(date);
      day = { date, ...ramadan, ...calculateDay(date, this.location, this.calculation, ramadan.ramadanDay !== null) };
      this.days.set(date, day);
    }
    return day;
  }

  /** All days of Ramadan: the current or next one, or a given Hijri year. */
  getCalendar(options: { hijriYear?: number } = {}): RamadanCalendar {
    const season = options.hijriYear ? this.ramadan.byYear(options.hijriYear) : this.ramadan.currentOrNext(this.today());
    const days = Array.from({ length: season.days }, (_, index) => this.getDay(addDays(season.start, index)));
    return { season, days, location: this.location, calculation: this.calculation };
  }

  getConfig(): Readonly<MahtabConfig> { return this.config; }
  getLocation(): ActiveLocation { return this.location; }
  /** Localised text, times and numbers matching the current config. */
  get format(): Formatter { return this.formatter; }

  // ---- Listening ----

  on<K extends keyof MahtabEvents>(event: K, listener: (payload: MahtabEvents[K]) => void): () => void {
    return this.emitter.on(event, listener);
  }

  /** Called every second and after any change. Pairs with `getSnapshot` for `useSyncExternalStore`. */
  subscribe = (listener: () => void): (() => void) => this.emitter.on('tick', listener);

  // ---- Changing things ----

  /** Merges new options over the current ones. */
  configure(options: MahtabOptions): void {
    this.config = resolveConfig(this.config, options);
    if (options.location !== undefined) {
      this.locationTurn++;
      this.location = initialLocation(this.config, this.store);
    } else if (this.location.source === 'config') {
      this.location = initialLocation(this.config, this.store);
    } else if (this.location.cityId) {
      this.location = toLocation(this.location.cityId, this.location.source, this.config.locale);
    }
    this.location = this.named(this.location);
    this.rebuild();
    this.emitter.emit('configchange', this.config);
    this.emitter.emit('locationchange', this.location);
    this.tick();
  }

  /** The visitor's own choice; remembered for next time. */
  setLocation(input: string | Place): ActiveLocation {
    this.locationTurn++;
    const next = toLocation(input, 'saved', this.config.locale);
    if (next.cityId) saveLocation(this.store, { city: next.cityId });
    return this.applyLocation(next);
  }

  /** Asks the browser for permission. Rejects with a `MahtabError` when refused; the old location stays. */
  async useDeviceLocation(): Promise<ActiveLocation> {
    const turn = ++this.locationTurn;
    const place = await readDevicePosition();
    if (turn !== this.locationTurn || this.destroyed) return this.location;
    saveLocation(this.store, { device: place });
    return this.applyLocation(toLocation(place, 'device', this.config.locale));
  }

  /** Reads the announced Ramadan dates now instead of at the next check. Resolves to whether they could be read. */
  async refreshDates(): Promise<boolean> {
    return this.feed.load(this.sources());
  }

  /** For `reminders.*.notification`. Call it from a click. */
  async requestNotificationPermission(): Promise<NotificationPermission> {
    return typeof Notification === 'undefined' ? 'denied' : Notification.requestPermission();
  }

  /** Emits a sample reminder so you can see your design without waiting for iftar. */
  previewReminder(level: ReminderLevel = 'soft', event: ReminderEvent = 'iftar'): Reminder {
    const minutesBefore = level === 'soft' ? 15 : 5;
    const reminder: Reminder = {
      id: `preview|${level}|${event}`, level, event, minutesBefore, remainingMs: minutesBefore * 60_000,
      at: eventTime(this.getDay(), event), day: this.getDay(), preview: true,
    };
    this.emitter.emit('reminder', reminder);
    return reminder;
  }

  /** The reminder in words, in the configured language: `Iftar in 15 minutes` / `at 5:58 pm, Dhaka`. */
  describeReminder({ event, remainingMs, at }: Reminder): { title: string; detail: string } {
    const { formatter } = this;
    const kind = event === 'sehri' ? 'Sehri' : event === 'iftar' ? 'Iftar' : 'Prayer';
    return {
      title: formatter.text(`${remainingMs > 0 ? 'reminder' : 'now'}${kind}`, { name: formatter.labels[event], time: formatter.minutes(remainingMs) }),
      detail: `${formatter.text('at', { time: formatter.time(at) })}, ${this.location.label}`,
    };
  }

  destroy(): void {
    this.destroyed = true;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', this.wake);
    this.emitter.clear();
  }

  // ---- Internals ----

  private today(): CivilDate { return civilDate(this.config.now(), this.location.timeZone); }

  private async settle(): Promise<void> {
    const turn = this.locationTurn;
    const place = await refreshFromDevice(this.config, this.location);
    if (place && turn === this.locationTurn && !this.destroyed) this.applyLocation(toLocation(place, 'device', this.config.locale));
    this.settled = true;
  }

  private named(location: ActiveLocation): ActiveLocation {
    if (location.label && location.source !== 'device') return location;
    const format = new Formatter(this.config, location.timeZone);
    const near = nearestCity(location);
    return { ...location, label: near ? format.text('near', { city: this.config.locale === 'bn' ? near.labelBn : near.label }) : format.text('yourLocation') };
  }

  private applyLocation(location: ActiveLocation): ActiveLocation {
    this.location = this.named(location);
    this.rebuild();
    this.emitter.emit('locationchange', this.location);
    this.tick();
    return this.location;
  }

  private rebuild(): void {
    const { hijriOffset, ...regional } = regionFor(this.location.timeZone);
    this.calculation = { ...regional, ...this.config.calculation };
    this.ramadan = new RamadanResolver(this.config.ramadan, this.config.ramadan.offset ?? hijriOffset, this.feed.dates(this.sources()), this.location.timeZone);
    this.formatter = new Formatter(this.config, this.location.timeZone);
    this.days.clear();
    this.snapshot = null;
  }

  /** Addresses of the date file, in order of preference. Empty means no requests. */
  private sources(): string[] {
    const { update, source } = this.config.ramadan;
    return update === 'manual' ? [] : [source ?? officialSource ?? []].flat();
  }

  private datesChanged(): void {
    if (this.destroyed) return;
    this.rebuild();
    this.emitter.emit('configchange', this.config);
    this.tick();
  }

  private takeSnapshot(): Snapshot {
    const now = this.config.now();
    const date = civilDate(now, this.location.timeZone);
    const today = this.getDay(date);
    // Yesterday matters because Isha can fall after midnight at high latitudes.
    const window = [this.getDay(addDays(date, -1)), today, this.getDay(addDays(date, 1))];
    const prayers = window.flatMap((day) => prayerNames.map((name) => ({ name, at: day.times[name] })));
    const next = prayers.find(({ at }) => at > now)!;
    const current = prayers.filter(({ at }) => at <= now).pop();
    const dawnOver = current?.name === 'fajr' && now >= today.times.sunrise;
    const season = this.ramadan.currentOrNext(date);
    return {
      now, today, season,
      location: this.location,
      calculation: this.calculation,
      daysUntilRamadan: Math.max(0, daysBetween(date, season.start)),
      // Fajr ends at sunrise; until Dhuhr no obligatory prayer is running.
      currentPrayer: dawnOver ? null : current?.name ?? null,
      nextPrayer: { ...next, remainingMs: next.at.getTime() - now.getTime() },
      fasting: fastingState(window, now),
    };
  }

  private start(): void {
    document.addEventListener('visibilitychange', this.wake);
    const loop = () => {
      this.tick();
      // Aim at the next whole second, so countdowns do not drift.
      if (!this.destroyed) this.timer = setTimeout(loop, 1000 - (Date.now() % 1000) + 5);
    };
    this.timer = setTimeout(loop, 0);
  }

  private readonly wake = () => { if (document.visibilityState === 'visible') this.tick(true); };

  private tick(returning = false): void {
    if (this.destroyed) return;
    const before = this.snapshot?.fasting;
    this.snapshot = this.takeSnapshot();
    this.emitter.emit('tick', this.snapshot);
    if (before && before.phase !== this.snapshot.fasting.phase) this.emitter.emit('phasechange', this.snapshot);
    // Wait for the real location, or a visitor could be reminded for the fallback city.
    if (this.settled) this.remind(this.snapshot);
    this.feed.poll(this.sources(), { inSeason: this.snapshot.daysUntilRamadan <= 3, returning });
  }

  private remind({ now, today }: Snapshot): void {
    const days = [this.getDay(addDays(today.date, -1)), today, this.getDay(addDays(today.date, 1))];
    const fresh = this.log.take(dueReminders(days, this.config.reminders, now), now);
    for (const reminder of fresh) this.emitter.emit('reminder', reminder);
  }
}

function fastingState(window: DaySchedule[], now: Date): FastingState {
  const moments = window.filter((day) => day.ramadanDay !== null)
    .flatMap((day) => [{ name: 'sehri' as FastName, at: day.sehriEnd, day }, { name: 'iftar' as FastName, at: day.iftar, day }]);
  const found = moments.find(({ at }) => at > now);
  if (!found) return { phase: 'off', next: null, day: null, progress: 0 };
  // The eve of Ramadan starts at sunset, not at the previous midnight.
  if (found.name === 'sehri' && found.day.ramadanDay === 1) {
    const eve = window[window.indexOf(found.day) - 1];
    if (eve && now < eve.iftar) return { phase: 'off', next: null, day: null, progress: 0 };
  }
  const next: Upcoming<FastName> = { name: found.name, at: found.at, remainingMs: found.at.getTime() - now.getTime() };
  if (found.name === 'sehri') return { phase: 'sehri', next, day: found.day, progress: 0 };
  const { sehriEnd, iftar } = found.day;
  return { phase: 'fasting', next, day: found.day, progress: (now.getTime() - sehriEnd.getTime()) / (iftar.getTime() - sehriEnd.getTime()) };
}

export function createMahtab(options?: MahtabOptions): MahtabClient {
  return new MahtabClient(options);
}

/** Built-in cities, for making your own picker. */
export { cities };
