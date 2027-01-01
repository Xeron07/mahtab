"use client"

import * as React from "react"
import { LocateFixed, Moon, Sunset } from "lucide-react"
import { cities, type DaySchedule } from "mahtab"
import { useMahtab, useMahtabCalendar } from "mahtab/react"

import { NightSky, RamadanMoon } from "@/components/ramadan-moon"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

const sehriColor = "text-sky-700 dark:text-sky-300"
const iftarColor = "text-orange-700 dark:text-orange-300"
const focus = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
/** Today wears the colours of iftar. */
const dusk = "bg-linear-to-br from-[#3a2263] via-[#8f3f70] to-[#d9735a]"

export interface RamadanCalendarProps {
  className?: string
  onDaySelect?: (day: DaySchedule) => void
}

/** Selection and layout shared by both sizes. */
function useCalendar(onDaySelect?: (day: DaySchedule) => void) {
  const mahtab = useMahtab()
  const calendar = useMahtabCalendar()
  const [picked, setPicked] = React.useState<string | null>(null)
  if (!mahtab || !calendar) return null

  const { days, today } = calendar
  const { format } = mahtab
  const { labels } = format
  const { weekStart } = mahtab.getConfig()
  // The visitor's pick, else today, else the first fast.
  const selected = days.find((day) => day.date === picked) ?? days.find((day) => day.date === today.date) ?? days[0]!

  return {
    ...calendar,
    mahtab,
    format,
    labels,
    selected,
    /** Weekday column, 1–7, of 1 Ramadan. */
    firstColumn: ((new Date(`${days[0]!.date}T12:00:00Z`).getUTCDay() - weekStart + 7) % 7) + 1,
    // 1 January 2023 was a Sunday.
    weekdays: (style: "short" | "narrow") =>
      Array.from({ length: 7 }, (_, index) => format.date(`2023-01-0${1 + ((weekStart + index) % 7)}`, { weekday: style })),
    /** Props for the button of one day. */
    dayButton: (day: DaySchedule) => ({
      type: "button" as const,
      "aria-pressed": day === selected,
      "aria-label": [
        `${labels.day} ${format.number(day.ramadanDay!)}, ${format.date(day.date, { weekday: "long", day: "numeric", month: "long" })}`,
        `${labels.sehriEnds} ${format.time(day.sehriEnd)}, ${labels.iftarAt} ${format.time(day.iftar)}`,
        ...(day.tentative ? [labels.tentativeDay] : []),
      ].join(". "),
      onClick: () => {
        setPicked(day.date)
        onDaySelect?.(day)
      },
    }),
  }
}

/** All of Ramadan, with every prayer for the chosen day. Becomes a list when narrow. */
export function RamadanCalendar({ className, onDaySelect }: RamadanCalendarProps) {
  const calendar = useCalendar(onDaySelect)
  const cityId = React.useId()
  const [status, setStatus] = React.useState<"idle" | "locating" | "failed">("idle")
  if (!calendar) return <Skeleton className={cn("h-[640px] w-full rounded-xl", className)} />

  const { mahtab, format, labels, season, days, today, location, selected, firstColumn, weekdays, dayButton } = calendar
  const bangla = mahtab.getConfig().locale === "bn"

  async function locate() {
    setStatus("locating")
    try {
      await mahtab.useDeviceLocation()
      setStatus("idle")
    } catch {
      setStatus("failed")
    }
  }

  const prayers: [string, Date][] = [
    [labels.fajr, selected.times.fajr],
    [labels.sunrise, selected.times.sunrise],
    [labels.dhuhr, selected.times.dhuhr],
    [labels.asr, selected.times.asr],
    [labels.maghrib, selected.times.maghrib],
    [labels.isha, selected.times.isha],
  ]

  return (
    <Card className={cn("@container w-full gap-0 overflow-hidden py-0", className)}>
      <NightSky day={selected.ramadanDay!} at="11% 62%" className="p-4 @2xl:px-6 @2xl:py-5">
        <header data-slot="calendar-header" className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              {labels.ramadan} {format.number(season.hijriYear)}
            </h2>
            <p className="mt-1 text-sm text-white/80">
              {format.date(season.start, { day: "numeric", month: "long" })} –{" "}
              {format.date(season.end, { day: "numeric", month: "long", year: "numeric" })}
              <br />
              {labels[season.status]}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor={cityId} className="sr-only">
              {labels.location}
            </label>
            <NativeSelect
              id={cityId}
              value={location.cityId ?? ""}
              className="border-white/30 bg-white/10 text-white dark:bg-white/10 dark:hover:bg-white/20 [&+svg]:text-white [&+svg]:opacity-90"
              onChange={(event) => {
                setStatus("idle")
                if (event.target.value) mahtab.setLocation(event.target.value)
              }}
            >
              {!location.cityId && <NativeSelectOption value="">{location.label}</NativeSelectOption>}
              {cities.map((city) => (
                <NativeSelectOption key={city.id} value={city.id}>
                  {bangla ? city.labelBn : city.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <Button
              type="button"
              variant="outline"
              className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white dark:border-white/30 dark:bg-white/10 dark:hover:bg-white/20"
              disabled={status === "locating"}
              onClick={locate}
            >
              <LocateFixed aria-hidden="true" />
              {status === "locating" ? labels.locating : labels.useMyLocation}
            </Button>
            {status === "failed" && (
              <p role="alert" className="w-full text-sm">
                {labels.locationFailed}
              </p>
            )}
          </div>
        </header>

        <div aria-live="polite" className="mt-4 flex flex-col gap-4 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <div className="flex items-center gap-4">
            <RamadanMoon day={selected.ramadanDay!} className="size-14 drop-shadow-[0_0_18px_rgb(255_232_180/0.45)] @2xl:size-16" />
            <div>
              <p className="text-xl leading-tight font-semibold tracking-tight">
                {labels.day} {format.number(selected.ramadanDay!)}
              </p>
              <p className="text-sm text-white/85">{format.date(selected.date, { weekday: "long", day: "numeric", month: "long" })}</p>
              {selected.tentative && <p className="text-sm text-white/85">{labels.tentativeDay}</p>}
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-6 @2xl:gap-8">
            <BigTime icon={Moon} label={labels.sehriEnds} time={format.time(selected.sehriEnd)} className="text-[#c3dcff]" />
            <BigTime icon={Sunset} label={labels.iftarAt} time={format.time(selected.iftar)} className="text-[#ffc79a]" />
          </dl>
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-x-3 gap-y-2 rounded-lg bg-white/10 px-4 py-2 @2xl:grid-cols-6">
          {prayers.map(([label, at]) => (
            <div key={label}>
              <dt className="text-xs text-white/80">{label}</dt>
              <dd className="text-sm font-semibold whitespace-nowrap tabular-nums">{format.time(at)}</dd>
            </div>
          ))}
        </dl>
      </NightSky>

      <div className="p-3 @2xl:p-4">
        <div
          aria-hidden="true"
          className="hidden grid-cols-7 gap-1.5 pb-1.5 text-center text-xs font-medium text-muted-foreground @2xl:grid"
        >
          {weekdays("short").map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
        <ol className="grid grid-cols-1 gap-1.5 @2xl:grid-cols-7" style={{ "--first": firstColumn } as React.CSSProperties}>
          {days.map((day, index) => {
            const isToday = day.date === today.date
            return (
              <li key={day.date} className={cn(index === 0 && "@2xl:[grid-column-start:var(--first)]")}>
                <button
                  {...dayButton(day)}
                  className={cn(
                    "flex w-full cursor-pointer overflow-hidden rounded-lg border bg-card text-start transition duration-200 hover:shadow-md motion-safe:hover:-translate-y-0.5 @2xl:flex-col",
                    focus,
                    day === selected && "ring-2 ring-primary ring-offset-2 ring-offset-card",
                    day.tentative && "border-dashed border-muted-foreground/60",
                    isToday && "border-transparent"
                  )}
                >
                  <NightSky
                    day={day.ramadanDay!}
                    at="85% 45%"
                    stars={false}
                    className={cn("flex w-20 shrink-0 items-center gap-1.5 px-2.5 py-1.5 @2xl:w-full @2xl:px-2", isToday && dusk)}
                  >
                    <span className="text-base leading-none font-semibold tabular-nums">{format.number(day.ramadanDay!)}</span>
                    <span className="hidden min-w-0 flex-1 truncate text-[11px] leading-none text-white/90 @2xl:block">
                      {isToday ? labels.today : format.date(day.date)}
                    </span>
                    <RamadanMoon day={day.ramadanDay!} className="ms-auto size-4.5" />
                  </NightSky>
                  <span
                    className={cn(
                      "flex min-w-0 flex-1 items-center justify-between gap-2 px-2.5 py-1 @2xl:block @2xl:px-2 @2xl:py-1.5",
                      isToday && "bg-secondary"
                    )}
                  >
                    <span className="min-w-0 truncate text-xs text-muted-foreground @2xl:hidden">
                      {format.date(day.date, { weekday: "short", day: "numeric", month: "short" })}
                      {isToday && <span className="font-semibold text-foreground"> · {labels.today}</span>}
                    </span>
                    <span className="grid text-xs leading-4.5 font-semibold tabular-nums">
                      <CellTime icon={Moon} className={sehriColor} time={format.time(day.sehriEnd)} />
                      <CellTime icon={Sunset} className={iftarColor} time={format.time(day.iftar)} />
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        <p className="flex flex-wrap items-center gap-x-5 gap-y-1 px-1 pt-3 text-xs text-muted-foreground">
          <CellTime icon={Moon} className={cn("font-medium", sehriColor)} time={labels.sehriEnds} />
          <CellTime icon={Sunset} className={cn("font-medium", iftarColor)} time={labels.iftarAt} />
          {season.lastDayTentative && (
            <span>
              {labels.day} {format.number(30)}: {labels.tentativeDay}
            </span>
          )}
        </p>
      </div>
    </Card>
  )
}

type Icon = typeof Moon

function BigTime({ icon: Icon, label, time, className }: { icon: Icon; label: string; time: string; className: string }) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-sm text-white/85">
        <Icon aria-hidden="true" className="size-4" />
        {label}
      </dt>
      <dd className={cn("text-2xl font-semibold tracking-tight whitespace-nowrap tabular-nums", className)}>{time}</dd>
    </div>
  )
}

function CellTime({ icon: Icon, time, className }: { icon: Icon; time: string; className: string }) {
  return (
    <span className={cn("flex items-center gap-1 whitespace-nowrap", className)}>
      <Icon aria-hidden="true" className="size-3 shrink-0" />
      {time}
    </span>
  )
}

/** The month at a glance, for sidebars and small popups. */
export function RamadanMiniCalendar({ className, onDaySelect }: RamadanCalendarProps) {
  const calendar = useCalendar(onDaySelect)
  if (!calendar) return <Skeleton className={cn("h-[460px] w-full max-w-xs rounded-xl", className)} />
  const { format, labels, season, days, today, location, selected, firstColumn, weekdays, dayButton } = calendar

  return (
    <Card className={cn("w-full max-w-xs gap-0 overflow-hidden py-0", className)}>
      <NightSky day={selected.ramadanDay!} at="18% 48%" className="p-4">
        <header data-slot="calendar-header" className="flex items-baseline justify-between gap-2">
          <h2 className="font-semibold">
            {labels.ramadan} {format.number(season.hijriYear)}
          </h2>
          <p className="text-sm text-white/80">
            {location.source === "default" ? format.text("defaultLocation", { city: location.label }) : location.label}
          </p>
        </header>
        <div aria-live="polite">
          <div className="mt-4 flex items-center gap-3">
            <RamadanMoon day={selected.ramadanDay!} className="size-14 drop-shadow-[0_0_16px_rgb(255_232_180/0.45)]" />
            <div>
              <p className="text-xl leading-tight font-semibold">
                {labels.day} {format.number(selected.ramadanDay!)}
              </p>
              <p className="text-sm text-white/85">{format.date(selected.date, { weekday: "long", day: "numeric", month: "short" })}</p>
            </div>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <dt className="text-xs text-white/80">{labels.sehriEnds}</dt>
              <dd className="text-xl font-semibold text-[#c3dcff] tabular-nums">{format.time(selected.sehriEnd)}</dd>
            </div>
            <div>
              <dt className="text-xs text-white/80">{labels.iftarAt}</dt>
              <dd className="text-xl font-semibold text-[#ffc79a] tabular-nums">{format.time(selected.iftar)}</dd>
            </div>
          </dl>
        </div>
      </NightSky>

      <div className="p-3">
        <div aria-hidden="true" className="grid grid-cols-7 pb-1 text-center text-xs font-medium text-muted-foreground">
          {weekdays("narrow").map((name, index) => (
            <span key={index}>{name}</span>
          ))}
        </div>
        <ol className="grid grid-cols-7 gap-1">
          {days.map((day, index) => (
            <li key={day.date} style={index === 0 ? { gridColumnStart: firstColumn } : undefined}>
              <button
                {...dayButton(day)}
                className={cn(
                  "grid h-12 w-full cursor-pointer content-center justify-items-center gap-1 rounded-lg border border-transparent bg-muted/70 transition-colors hover:bg-accent",
                  focus,
                  day.date === today.date && cn(dusk, "text-white"),
                  day === selected && "ring-2 ring-primary ring-offset-1 ring-offset-card",
                  day.tentative && "border-dashed border-muted-foreground/60 bg-transparent"
                )}
              >
                <RamadanMoon day={day.ramadanDay!} className="size-4" />
                <span className="text-xs leading-none font-semibold tabular-nums">{format.number(day.ramadanDay!)}</span>
              </button>
            </li>
          ))}
        </ol>
        {(selected.tentative || season.status === "expected") && (
          <p className="px-1 pt-3 text-xs text-muted-foreground">{selected.tentative ? labels.tentativeDay : labels.expected}</p>
        )}
      </div>
    </Card>
  )
}
