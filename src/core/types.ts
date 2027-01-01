/** A calendar day with no time or zone attached: `YYYY-MM-DD`. */
export type CivilDate = string;

export type PrayerName = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export type TimeName = PrayerName | 'sunrise';
export type FastName = 'sehri' | 'iftar';
export type ReminderEvent = PrayerName | FastName;
export type ReminderLevel = 'soft' | 'hard';

export type MethodName =
  | 'MuslimWorldLeague' | 'Egyptian' | 'Karachi' | 'UmmAlQura' | 'Dubai'
  | 'MoonsightingCommittee' | 'NorthAmerica' | 'Kuwait' | 'Qatar'
  | 'Singapore' | 'Tehran' | 'Turkey';
export type Madhab = 'shafi' | 'hanafi';

export interface Coordinates { latitude: number; longitude: number }

export interface Place extends Coordinates {
  /** IANA zone, e.g. `Asia/Dhaka`. Every time and date is worked out in this zone. */
  timeZone: string;
  label?: string;
}

/** Where the active location came from. `default` means the fallback is in use. */
export type LocationSource = 'config' | 'saved' | 'device' | 'default';

export interface ActiveLocation extends Place {
  label: string;
  source: LocationSource;
  /** Set when the location is one of the built-in cities. */
  cityId?: string;
}

export interface CalculationSettings {
  method: MethodName;
  madhab: Madhab;
  /** Minutes between the end of sehri and the announced start of Fajr. */
  fajrMargin: number;
  /** Safety minutes added after sunset before iftar / Maghrib. */
  iftarMargin: number;
}

export interface DaySchedule {
  date: CivilDate;
  times: Record<TimeName, Date>;
  /** Last moment to eat. Rounded down to the minute, so it is never late. */
  sehriEnd: Date;
  /** Moment to break the fast. Never earlier than sunset. */
  iftar: Date;
  /** 1–30 during Ramadan, otherwise `null`. */
  ramadanDay: number | null;
  /** True for a 30th day that only happens if the moon is not sighted on the 29th. */
  tentative: boolean;
}

export interface RamadanSeason {
  hijriYear: number;
  start: CivilDate;
  end: CivilDate;
  days: 29 | 30;
  /** `expected` until you pass the announced date in `ramadan.start`. */
  status: 'confirmed' | 'expected';
  lastDayTentative: boolean;
}

export interface RamadanCalendar {
  season: RamadanSeason;
  days: DaySchedule[];
  location: ActiveLocation;
  calculation: CalculationSettings;
}

export interface Upcoming<Name extends string> {
  name: Name;
  at: Date;
  remainingMs: number;
}

export interface FastingState {
  /** `sehri`: may eat, counting to the end of sehri. `fasting`: counting to iftar. `off`: no fast within a day. */
  phase: 'sehri' | 'fasting' | 'off';
  next: Upcoming<FastName> | null;
  /** The fast that `next` belongs to. */
  day: DaySchedule | null;
  /** 0–1 through the current fast; 0 when not fasting. */
  progress: number;
}

export interface Snapshot {
  now: Date;
  location: ActiveLocation;
  calculation: CalculationSettings;
  today: DaySchedule;
  season: RamadanSeason;
  /** Whole days until 1 Ramadan; 0 during Ramadan. */
  daysUntilRamadan: number;
  currentPrayer: PrayerName | null;
  nextPrayer: Upcoming<PrayerName>;
  fasting: FastingState;
}

export interface Reminder {
  id: string;
  level: ReminderLevel;
  event: ReminderEvent;
  at: Date;
  /** The configured lead time that triggered this. */
  minutesBefore: number;
  remainingMs: number;
  day: DaySchedule;
  /** True when it came from `previewReminder()`. */
  preview: boolean;
}

/** One lead time, several, or different ones per event. Minutes. */
export type LeadTime = number | number[] | Partial<Record<ReminderEvent, number | number[]>>;

export interface ReminderChannel {
  enabled: boolean;
  before: LeadTime;
  events: ReminderEvent[];
  /** Play a short chime. Browsers mute it until the visitor has interacted with the page. */
  sound: boolean;
  /** Also raise a system notification when the tab is hidden and permission was granted. */
  notification: boolean;
}

export interface ReminderSettings {
  soft: ReminderChannel;
  hard: ReminderChannel;
  /** `false` keeps the events but lets you draw the reminder yourself. */
  ui: boolean;
}

export interface RamadanSettings {
  /**
   * Where the announced date comes from.
   * - `live` (default): a date file read while the page is open. `start` is the fallback when it cannot be reached.
   * - `manual`: only `start` and `days`. Nothing is requested, so a new date needs a new build or a `configure()` call.
   */
  update?: 'live' | 'manual';
  /** Address of the date file for `live`, or several to try in order. Defaults to the file kept by the package. */
  source?: string | string[];
  /** The announced first day. Marks the calendar as confirmed. */
  start?: CivilDate;
  /** Set once the length is known. Only used together with `start`. */
  days?: 29 | 30;
  /** Days after the Umm al-Qura (Saudi) date. Defaults by region: 1 in South Asia, else 0. */
  offset?: number;
}

/** Announced dates by Hijri year, then time zone: `{ "1448": { "Asia/Dhaka": { "start": "2027-02-09", "days": 29 } } }`. */
export type AnnouncedDates = Record<string, Record<string, { start: CivilDate; days?: 29 | 30 }>>;

export type Locale = 'en' | 'bn';
export type ThemeMode = 'auto' | 'light' | 'dark';

export interface MahtabConfig {
  /** `auto`, a built-in city id, or coordinates with a time zone. */
  location: 'auto' | (string & {}) | Place;
  /** Used by `auto` until the device location is known. */
  fallbackLocation: string | Place;
  /** Ask for the device location on load. Off by default: the UI offers a button instead. */
  askForLocation: boolean;
  /** Overrides on top of the regional convention. */
  calculation: Partial<CalculationSettings>;
  ramadan: RamadanSettings;
  reminders: ReminderSettings;
  locale: Locale;
  /** Replace any text, e.g. `{ sehri: 'Suhoor' }`. */
  labels: Partial<Labels>;
  hour12: boolean;
  theme: ThemeMode;
  /** First column of the calendar, 0 = Sunday. */
  weekStart: number;
  /** Remember the visitor's location and shown reminders in localStorage. */
  persist: boolean;
  /** Clock override for tests and demos. */
  now: () => Date;
}

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (...args: never[]) => unknown ? T[K]
    : T[K] extends unknown[] ? T[K]
    : T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export type MahtabOptions = Partial<Omit<MahtabConfig, 'reminders'>> & {
  reminders?: { ui?: boolean; soft?: Partial<ReminderChannel>; hard?: Partial<ReminderChannel> };
};

export interface Labels {
  ramadan: string; sehri: string; iftar: string;
  sehriEnds: string; iftarAt: string; sehriEndsIn: string; iftarIn: string;
  fajr: string; sunrise: string; dhuhr: string; asr: string; maghrib: string; isha: string;
  day: string; date: string; prayerTimes: string; calendar: string; now: string; today: string;
  prayerIn: string; startsInDays: string; startsTomorrow: string; firstFast: string;
  expected: string; confirmed: string; tentativeDay: string;
  location: string; useMyLocation: string; locating: string; locationFailed: string; yourLocation: string; near: string; defaultLocation: string;
  close: string; dismiss: string; gotIt: string;
  reminderSehri: string; reminderIftar: string; reminderPrayer: string;
  nowSehri: string; nowIftar: string; nowPrayer: string;
  minutes: string; minute: string; at: string;
}

export interface MahtabEvents {
  tick: Snapshot;
  reminder: Reminder;
  /** The fasting phase changed: sehri ended, iftar arrived, or Ramadan began or ended. */
  phasechange: Snapshot;
  locationchange: ActiveLocation;
  configchange: MahtabConfig;
}
