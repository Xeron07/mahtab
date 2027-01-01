import { DAY } from './dates';
import type { Snapshot } from './types';

export type SkyMood = 'night' | 'dawn' | 'day' | 'dusk';

export interface SkyState {
  mood: SkyMood;
  /** Sun up: draw the sun. Otherwise draw the moon. */
  daylight: boolean;
  /** 0–1 along the arc: sunrise to sunset by day, sunset to sunrise by night. */
  progress: number;
}

const HOUR = 3_600_000;

/** What the sky looks like at this moment, for drawing a scene. */
export function skyState({ now, today }: Snapshot): SkyState {
  const [time, sehriEnd, sunrise, iftar] = [now, today.sehriEnd, today.times.sunrise, today.iftar].map(Number) as [number, number, number, number];
  const mood: SkyMood = time < sehriEnd - HOUR || time >= iftar + HOUR / 3 ? 'night'
    : time < sunrise + HOUR / 4 ? 'dawn'
    : time < iftar - HOUR * 0.75 ? 'day' : 'dusk';
  if (time >= sunrise && time < iftar) return { mood, daylight: true, progress: (time - sunrise) / (iftar - sunrise) };
  // Yesterday's sunset and tomorrow's sunrise are within a minute or two of today's.
  const [from, to] = time >= iftar ? [iftar, sunrise + DAY] : [iftar - DAY, sunrise];
  return { mood, daylight: false, progress: (time - from) / (to - from) };
}
