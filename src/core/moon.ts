const LUNAR_MONTH = 29.53;

/**
 * Geometry of the lit part of the moon on a night of the lunar month, centred on 0,0.
 * Mirror it horizontally when `waning`. Pair it with a full circle for the dark side.
 * `illumination` is the lit share of the disc, 0–1.
 */
export function moonShape(day: number, radius = 10): { path: string; waning: boolean; illumination: number } {
  const age = Math.min(0.94, Math.max(0.075, day / LUNAR_MONTH));
  const waning = age > 0.5;
  const phase = waning ? 1 - age : age;
  const terminator = (Math.abs(Math.cos(2 * Math.PI * phase)) * radius).toFixed(2);
  return { waning, illumination: (1 - Math.cos(2 * Math.PI * age)) / 2, path: `M0 ${-radius}A${radius} ${radius} 0 0 1 0 ${radius}A${terminator} ${radius} 0 0 ${phase < 0.25 ? 0 : 1} 0 ${-radius}Z` };
}
