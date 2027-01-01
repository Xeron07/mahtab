"use client"

import { CloudSun, Moon, Sun, SunDim, Sunrise, Sunset, type LucideIcon } from "lucide-react"
import type { TimeName } from "mahtab"
import { useMahtab, useMahtabSnapshot } from "mahtab/react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** Each prayer in the light of its own hour. */
const rows: [TimeName, LucideIcon, string][] = [
  ["fajr", SunDim, "from-[#141b4a] to-[#5b5fa8]"],
  ["sunrise", Sunrise, "from-[#4a4690] to-[#b5605f]"],
  ["dhuhr", Sun, "from-[#0f4c86] to-[#2f7ab3]"],
  ["asr", CloudSun, "from-[#24608f] to-[#a0622f]"],
  ["maghrib", Sunset, "from-[#3a1f5c] to-[#b04f5f]"],
  ["isha", Moon, "from-[#0b1430] to-[#2f4b7c]"],
]

/** Today's prayer times, marking the current and next one. */
export function PrayerTimes({ className }: { className?: string }) {
  const mahtab = useMahtab()
  const snapshot = useMahtabSnapshot()
  if (!mahtab || !snapshot) return <Skeleton className={cn("h-40 w-full rounded-xl", className)} />

  const { today, now, currentPrayer, nextPrayer, location } = snapshot
  const { format } = mahtab
  const { labels } = format

  return (
    <Card className={cn("@container w-full", className)}>
      <CardHeader>
        <CardTitle className="text-2xl tracking-tight">{labels.prayerTimes}</CardTitle>
        <CardDescription>
          {location.label}, {format.date(today.date, { weekday: "long", day: "numeric", month: "long" })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-2 @xl:grid-cols-6">
          {rows.map(([name, Icon, sky]) => {
            const at = today.times[name]
            const current = name === currentPrayer && at <= now
            const next = name === nextPrayer.name && at.getTime() === nextPrayer.at.getTime()
            return (
              <li
                key={name}
                aria-current={current ? "time" : undefined}
                className={cn(
                  "relative flex items-center gap-3 overflow-hidden rounded-xl bg-linear-to-b px-4 py-3 text-white @xl:min-h-36 @xl:flex-col @xl:items-start @xl:gap-0 @xl:p-4",
                  sky,
                  current && "ring-2 ring-primary ring-offset-2 ring-offset-card"
                )}
              >
                {/* The same icon, large and faint, as the scene behind the time. */}
                <Icon aria-hidden="true" strokeWidth={1} className="absolute -end-5 -bottom-5 hidden size-24 opacity-15 @xl:block" />
                <Icon aria-hidden="true" className="size-5 @xl:size-6" />
                <span className="flex-1 text-sm font-medium @xl:mt-auto @xl:flex-none">{labels[name]}</span>
                {(current || next) && (
                  <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium tabular-nums @xl:absolute @xl:end-3 @xl:top-3.5">
                    {current ? labels.now : format.duration(nextPrayer.remainingMs)}
                  </span>
                )}
                <span className="text-lg leading-tight font-semibold whitespace-nowrap tabular-nums @xl:text-xl">{format.time(at)}</span>
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}
