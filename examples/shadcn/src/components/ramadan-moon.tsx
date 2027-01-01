import type { ReactNode } from "react"
import { moonShape } from "mahtab"

import { cn } from "@/lib/utils"

/** The moon as it looks on a given night of the lunar month. Decorative. */
export function RamadanMoon({ day, className }: { day: number; className?: string }) {
  const { path, waning } = moonShape(day)
  return (
    <svg viewBox="-11 -11 22 22" aria-hidden="true" className={cn("size-5 shrink-0", className)}>
      <circle r="10" className="fill-[#4b4668]" />
      <g transform={waning ? "scale(-1 1)" : undefined}>
        <path d={path} className="fill-[#f5dfa6]" />
      </g>
    </svg>
  )
}

/** Kept to the edges and the middle, where no text sits. */
const starfield = [
  [4, 5, 0.9],
  [38, 9, 1],
  [52, 24, 1.2],
  [48, 60, 0.8],
  [30, 94, 0.9],
  [57, 93, 1],
  [96, 6, 1.1],
  [97, 93, 0.8],
]
  .map(([x, y, r]) => `radial-gradient(circle at ${x}% ${y}%, #fff ${r}px, transparent ${r! + 0.6}px)`)
  .join(",")

/**
 * A patch of night sky for one night of Ramadan. The moonlight grows and fades with
 * the real phase, and the stars dim as the moon gets brighter. `at` is where the moon sits;
 * turn `stars` off where they would crowd the text.
 */
export function NightSky({
  day,
  at = "80% 40%",
  stars = true,
  className,
  children,
}: {
  day: number
  at?: string
  stars?: boolean
  className?: string
  children?: ReactNode
}) {
  const { illumination } = moonShape(day)
  return (
    <div className={cn("relative isolate overflow-hidden bg-linear-to-br from-[#0d1433] via-[#232a5e] to-[#46417f] text-white", className)}>
      {stars && (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{ backgroundImage: starfield, opacity: 0.85 - illumination * 0.55 }}
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage: `radial-gradient(circle at ${at}, rgb(178 168 255 / ${(0.12 + illumination * 0.5).toFixed(2)}), transparent 60%)`,
        }}
      />
      {children}
    </div>
  )
}
