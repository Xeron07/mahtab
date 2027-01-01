"use client"

import { useMahtab, useMahtabSnapshot } from "mahtab/react"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** Countdown to iftar or the end of sehri. Outside Ramadan it counts to the next prayer. */
export function RamadanTimes({ className }: { className?: string }) {
  const mahtab = useMahtab()
  const snapshot = useMahtabSnapshot()
  if (!mahtab || !snapshot) return <Skeleton className={cn("h-80 w-full max-w-sm rounded-xl", className)} />

  const { fasting, nextPrayer, season, daysUntilRamadan, location } = snapshot
  const { format } = mahtab
  const { labels } = format
  const day = fasting.day ?? mahtab.getDay(season.start)
  const prayer = labels[nextPrayer.name]

  const title = fasting.day
    ? `${labels.ramadan} ${format.number(day.ramadanDay!)}`
    : daysUntilRamadan === 0
      ? labels.ramadan
      : daysUntilRamadan === 1
        ? labels.startsTomorrow
        : format.text("startsInDays", { n: format.number(daysUntilRamadan) })
  const counting =
    fasting.phase === "off" ? format.text("prayerIn", { name: prayer }) : fasting.phase === "sehri" ? labels.sehriEndsIn : labels.iftarIn

  return (
    <Card className={cn("w-full max-w-sm", className)}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          {location.source === "default" ? format.text("defaultLocation", { city: location.label }) : location.label}
          {", "}
          {format.date(day.date, { weekday: "long", day: "numeric", month: "long" })}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div role="timer">
          <p className="text-sm text-muted-foreground">{counting}</p>
          <p className="text-5xl font-semibold tracking-tight tabular-nums">{format.duration((fasting.next ?? nextPrayer).remainingMs)}</p>
        </div>
        {fasting.phase === "fasting" && <Progress value={Math.round(fasting.progress * 100)} aria-label={labels.iftarIn} />}
        <dl className="grid grid-cols-2 gap-4">
          <div>
            <dt className="text-sm text-muted-foreground">{labels.sehriEnds}</dt>
            <dd className="text-xl font-semibold text-sky-700 tabular-nums dark:text-sky-400">{format.time(day.sehriEnd)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">{labels.iftarAt}</dt>
            <dd className="text-xl font-semibold text-orange-700 tabular-nums dark:text-orange-400">{format.time(day.iftar)}</dd>
          </div>
        </dl>
      </CardContent>
      <CardFooter className="text-sm text-muted-foreground">
        {fasting.phase === "off" ? (
          <p>{labels[season.status]}</p>
        ) : (
          <p className="flex w-full justify-between gap-4">
            <span>{prayer}</span>
            <span className="text-foreground tabular-nums">{format.time(nextPrayer.at)}</span>
          </p>
        )}
      </CardFooter>
    </Card>
  )
}
