import { deviceTimeZone, isTimeZone } from './dates';
import { MahtabError } from './errors';
import type { Store } from './storage';
import type { ActiveLocation, Locale, LocationSource, MahtabConfig, Place } from './types';

export interface City extends Place { id: string; label: string; labelBn: string; country: string }

const city = (id: string, label: string, labelBn: string, country: string, latitude: number, longitude: number, timeZone: string): City =>
  ({ id, label, labelBn, country, latitude, longitude, timeZone });

export const cities: readonly City[] = [
  city('dhaka', 'Dhaka', 'ঢাকা', 'BD', 23.8103, 90.4125, 'Asia/Dhaka'),
  city('chattogram', 'Chattogram', 'চট্টগ্রাম', 'BD', 22.3569, 91.7832, 'Asia/Dhaka'),
  city('khulna', 'Khulna', 'খুলনা', 'BD', 22.8456, 89.5403, 'Asia/Dhaka'),
  city('rajshahi', 'Rajshahi', 'রাজশাহী', 'BD', 24.3745, 88.6042, 'Asia/Dhaka'),
  city('sylhet', 'Sylhet', 'সিলেট', 'BD', 24.8949, 91.8687, 'Asia/Dhaka'),
  city('barishal', 'Barishal', 'বরিশাল', 'BD', 22.701, 90.3535, 'Asia/Dhaka'),
  city('rangpur', 'Rangpur', 'রংপুর', 'BD', 25.7439, 89.2752, 'Asia/Dhaka'),
  city('mymensingh', 'Mymensingh', 'ময়মনসিংহ', 'BD', 24.7471, 90.4203, 'Asia/Dhaka'),
  city('makkah', 'Makkah', 'মক্কা', 'SA', 21.3891, 39.8579, 'Asia/Riyadh'),
  city('madinah', 'Madinah', 'মদিনা', 'SA', 24.5247, 39.5692, 'Asia/Riyadh'),
  city('dubai', 'Dubai', 'দুবাই', 'AE', 25.2048, 55.2708, 'Asia/Dubai'),
  city('kolkata', 'Kolkata', 'কলকাতা', 'IN', 22.5726, 88.3639, 'Asia/Kolkata'),
  city('delhi', 'Delhi', 'দিল্লি', 'IN', 28.6139, 77.209, 'Asia/Kolkata'),
  city('karachi', 'Karachi', 'করাচি', 'PK', 24.8607, 67.0011, 'Asia/Karachi'),
  city('kuala-lumpur', 'Kuala Lumpur', 'কুয়ালালামপুর', 'MY', 3.139, 101.6869, 'Asia/Kuala_Lumpur'),
  city('jakarta', 'Jakarta', 'জাকার্তা', 'ID', -6.2088, 106.8456, 'Asia/Jakarta'),
  city('istanbul', 'Istanbul', 'ইস্তাম্বুল', 'TR', 41.0082, 28.9784, 'Europe/Istanbul'),
  city('cairo', 'Cairo', 'কায়রো', 'EG', 30.0444, 31.2357, 'Africa/Cairo'),
  city('london', 'London', 'লন্ডন', 'GB', 51.5074, -0.1278, 'Europe/London'),
  city('new-york', 'New York', 'নিউইয়র্ক', 'US', 40.7128, -74.006, 'America/New_York'),
  city('toronto', 'Toronto', 'টরন্টো', 'CA', 43.6532, -79.3832, 'America/Toronto'),
  city('sydney', 'Sydney', 'সিডনি', 'AU', -33.8688, 151.2093, 'Australia/Sydney'),
];

export function isPlace(value: unknown): value is Place {
  const place = value as Place | null;
  return typeof place === 'object' && place !== null
    && Number.isFinite(place.latitude) && Math.abs(place.latitude) <= 90
    && Number.isFinite(place.longitude) && Math.abs(place.longitude) <= 180
    && isTimeZone(place.timeZone);
}

/** Turns a city id or raw coordinates into a labelled location, or throws a clear error. */
export function toLocation(input: string | Place, source: LocationSource, locale: Locale): ActiveLocation {
  if (typeof input === 'string') {
    const match = cities.find(({ id }) => id === input.toLowerCase());
    if (!match) throw new MahtabError('INVALID_CONFIG', `Unknown city "${input}". Use one of: ${cities.map(({ id }) => id).join(', ')}; or pass { latitude, longitude, timeZone }.`);
    const { id, latitude, longitude, timeZone, label, labelBn } = match;
    return { latitude, longitude, timeZone, source, cityId: id, label: locale === 'bn' ? labelBn : label };
  }
  if (!isPlace(input)) {
    throw new MahtabError('INVALID_CONFIG', 'A location needs latitude (±90), longitude (±180) and an IANA timeZone such as "Asia/Dhaka".');
  }
  const { latitude, longitude, timeZone, label } = input;
  return { latitude, longitude, timeZone, source, label: label ?? '' };
}

/** Nearest built-in city within 40 km. Runs offline, so coordinates never leave the device. */
export function nearestCity({ latitude, longitude }: Pick<Place, 'latitude' | 'longitude'>): City | null {
  const rad = Math.PI / 180;
  const distance = (to: City) => {
    const a = Math.sin(((to.latitude - latitude) * rad) / 2) ** 2
      + Math.cos(latitude * rad) * Math.cos(to.latitude * rad) * Math.sin(((to.longitude - longitude) * rad) / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(a));
  };
  const closest = cities.reduce((best, next) => (distance(next) < distance(best) ? next : best));
  return distance(closest) <= 40 ? closest : null;
}

export async function readDevicePosition(): Promise<Place> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    throw new MahtabError('LOCATION_UNAVAILABLE', 'This browser does not offer geolocation.');
  }
  const position = await new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, (error) => reject(new MahtabError(
      error.code === error.PERMISSION_DENIED ? 'LOCATION_DENIED' : 'LOCATION_UNAVAILABLE', error.message || 'Could not read the device location.',
    )), { maximumAge: 3_600_000, timeout: 10_000 });
  });
  // About 1 km: under five seconds of prayer time, and kinder to privacy.
  const round = (degrees: number) => Math.round(degrees * 100) / 100;
  return { latitude: round(position.coords.latitude), longitude: round(position.coords.longitude), timeZone: deviceTimeZone() };
}

async function devicePermissionGranted(): Promise<boolean> {
  try {
    return (await navigator.permissions.query({ name: 'geolocation' })).state === 'granted';
  } catch {
    return false;
  }
}

const SAVED = 'location';
type Saved = { city: string } | { device: Place };

export const saveLocation = (store: Store, value: Saved) => store.write(SAVED, value);

/** What can be shown immediately, before any asynchronous lookup. */
export function initialLocation(config: MahtabConfig, store: Store): ActiveLocation {
  const { location, locale, fallbackLocation } = config;
  if (location !== 'auto') return toLocation(location, 'config', locale);
  const saved = store.read<Partial<{ city: string; device: Place }>>(SAVED);
  if (saved?.city && cities.some(({ id }) => id === saved.city)) return toLocation(saved.city, 'saved', locale);
  // A device position saved in another time zone is stale: the visitor has travelled.
  if (isPlace(saved?.device) && saved.device.timeZone === deviceTimeZone()) return toLocation(saved.device, 'device', locale);
  return toLocation(fallbackLocation, 'default', locale);
}

/** Reads the device only if it is already allowed or the developer opted into asking. */
export async function refreshFromDevice(config: MahtabConfig, current: ActiveLocation): Promise<Place | null> {
  if (config.location !== 'auto' || current.source === 'saved' || typeof navigator === 'undefined') return null;
  if (!config.askForLocation && !(await devicePermissionGranted())) return null;
  try {
    return await readDevicePosition();
  } catch {
    return null;
  }
}
