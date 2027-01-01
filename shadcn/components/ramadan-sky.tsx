"use client"

import * as React from "react"
import { Clock, Moon, Sunset } from "lucide-react"
import { skyState, type SkyMood } from "mahtab"
import { useMahtab, useMahtabSnapshot } from "mahtab/react"

import { RamadanMoon } from "@/components/ramadan-moon"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

const skies: Record<SkyMood, string> = {
  night: "from-[#0b1430] via-[#1d3560] to-[#4d6f9c]",
  dawn: "from-[#131b47] via-[#4b539a] to-[#f2b59b]",
  day: "from-[#0f4c86] via-[#3580b8] to-[#a9d5e6]",
  dusk: "from-[#2c1d55] via-[#97406f] to-[#f8a467]",
}

/** Distant buildings, tinted by the haze. */
const haze: Record<SkyMood, string> = {
  night: "text-[#2a4470]",
  dawn: "text-[#94799c]",
  day: "text-[#5d9cc2]",
  dusk: "text-[#a14c68]",
}

/** The river at the bottom, deep enough to read white text on. */
const waters: Record<SkyMood, string> = {
  night: "bg-[#0c1838]/80",
  dawn: "bg-[#352a5c]/80",
  day: "bg-[#0e3f6b]/80",
  dusk: "bg-[#451a40]/80",
}

/** Light around the sun or moon. */
const glows: Record<SkyMood, string> = {
  night: "rgb(190 210 255 / 0.28)",
  dawn: "rgb(255 214 200 / 0.35)",
  day: "rgb(255 250 225 / 0.55)",
  dusk: "rgb(255 190 110 / 0.6)",
}

const stars = [
  [6, 20, 2],
  [13, 9, 3],
  [19, 30, 2],
  [27, 14, 2],
  [34, 6, 3],
  [41, 22, 2],
  [55, 8, 2],
  [62, 20, 3],
  [69, 7, 2],
  [76, 27, 2],
  [82, 12, 3],
  [89, 24, 2],
  [95, 10, 2],
  [9, 44, 2],
  [91, 42, 3],
  [24, 46, 2],
] as const

/**
 * The sky over a city by the river: the sun (or tonight's real moon) travels its arc
 * above a countdown to iftar or the end of sehri. Colours follow the time of day.
 */
export function RamadanSky({ className }: { className?: string }) {
  const mahtab = useMahtab()
  const snapshot = useMahtabSnapshot()
  if (!mahtab || !snapshot) return <Skeleton className={cn("h-[26rem] w-full rounded-xl", className)} />

  const { fasting, nextPrayer, season, daysUntilRamadan, location, today } = snapshot
  const { format } = mahtab
  const { labels } = format
  const day = fasting.day ?? mahtab.getDay(season.start)
  const prayer = labels[nextPrayer.name]
  const { mood, daylight, progress } = skyState(snapshot)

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
    <Card className={cn("@container w-full gap-0 overflow-hidden py-0", className)}>
      <Scene
        mood={mood}
        daylight={daylight}
        progress={progress}
        moonDay={fasting.day ? day.ramadanDay! : 4}
        dock={
          <>
            <dl className="flex">
              <Event icon={Moon} label={labels.sehriEnds} time={format.time(day.sehriEnd)} className="text-[#d3e5ff]" />
              <Event icon={Sunset} label={labels.iftarAt} time={format.time(day.iftar)} className="text-[#ffd9b5]" />
              {fasting.phase !== "off" && <Event icon={Clock} label={prayer} time={format.time(nextPrayer.at)} />}
            </dl>
            {fasting.phase === "off" && (
              <p className="mt-2 px-4 text-center text-xs text-white/90 @2xl:text-sm">
                {format.text("firstFast", { date: format.date(season.start) })}. {labels[season.status]}
              </p>
            )}
          </>
        }
      >
        <div data-slot="sky-header" className="absolute inset-x-0 top-0 flex justify-between gap-4 p-5 text-sm @2xl:p-7 @2xl:text-base">
          <p className="font-semibold">{title}</p>
          <p className="text-end">
            {location.source === "default" ? format.text("defaultLocation", { city: location.label }) : location.label}
            <span className="block text-white/85">{format.date(today.date, { weekday: "short", day: "numeric", month: "long" })}</span>
          </p>
        </div>
        <div role="timer" className="absolute inset-x-0 top-[31%] text-center">
          <p className="text-base font-medium @2xl:text-lg">{counting}</p>
          <Countdown text={format.duration((fasting.next ?? nextPrayer).remainingMs)} />
        </div>
      </Scene>
    </Card>
  )
}

/** An event and its time, set straight onto the water. A line that fades at both ends parts it from the one before. */
function Event({ icon: Icon, label, time, className }: { icon: typeof Moon; label: string; time: string; className?: string }) {
  return (
    <div className="relative min-w-0 flex-1 px-1 text-center not-first:before:absolute not-first:before:inset-y-1 not-first:before:start-0 not-first:before:w-px not-first:before:bg-linear-to-b not-first:before:from-transparent not-first:before:via-white/45 not-first:before:to-transparent">
      <dt className="flex flex-col items-center justify-center gap-1 text-sm leading-tight font-medium text-white/95 @2xl:flex-row @2xl:gap-2 @2xl:text-base">
        <Icon aria-hidden="true" className={cn("size-4 shrink-0 @2xl:size-4.5", className)} />
        {label}
      </dt>
      <dd
        className={cn(
          "mt-0.5 text-xl leading-tight font-semibold tracking-tight whitespace-nowrap tabular-nums [text-shadow:0_1px_12px_rgb(0_0_0/0.35)] @2xl:text-4xl @2xl:font-medium",
          className
        )}
      >
        {time}
      </dd>
    </div>
  )
}

/** Hours and minutes large, seconds smaller. Only the digits that change move. */
function Countdown({ text }: { text: string }) {
  const cut = text.lastIndexOf(":")
  const digits = (part: string, offset: number) =>
    [...part].map((char, index) => (
      <span key={`${offset + index}${char}`} className="inline-block motion-safe:animate-mahtab-tick">
        {char}
      </span>
    ))
  return (
    <p className="text-6xl leading-none font-light tracking-tight tabular-nums @2xl:text-8xl">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {digits(text.slice(0, cut), 0)}
        <span className="ms-2 text-[0.5em] font-normal text-white/90">{digits(text.slice(cut + 1), cut)}</span>
      </span>
    </p>
  )
}

interface SceneProps {
  mood: SkyMood
  daylight: boolean
  progress: number
  moonDay: number
  /** Sits over the water at the bottom. */
  dock: React.ReactNode
  children: React.ReactNode
}

function Scene({ mood, daylight, progress, moonDay, dock, children }: SceneProps) {
  const scene = React.useRef<HTMLDivElement>(null)
  useSweep(scene, progress, daylight)
  const starry = mood === "night" || mood === "dawn"
  const orbit = "absolute top-(--y) left-(--x) -translate-1/2"

  return (
    <div
      ref={scene}
      className="relative isolate h-[26rem] overflow-hidden text-white [--dock:6.5rem] @2xl:h-[31rem] @2xl:[--dock:7rem]"
      style={{ "--x": "7%", "--y": "76%" } as React.CSSProperties}
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {(Object.keys(skies) as SkyMood[]).map((name) => (
          <div
            key={name}
            className={cn(
              "absolute inset-0 bg-linear-to-b transition-opacity duration-1000 motion-reduce:transition-none",
              skies[name],
              name !== mood && "opacity-0"
            )}
          />
        ))}

        <div className={cn("transition-opacity duration-1000", !starry && "opacity-0")}>
          {stars.map(([x, y, size], index) => (
            <span
              key={x}
              className="absolute rounded-full bg-white motion-safe:animate-mahtab-twinkle"
              style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${(index * 0.7) % 4}s` }}
            />
          ))}
        </div>

        <div className={cn("transition-opacity duration-1000", starry && "opacity-0")}>
          <Cloud className="top-[15%] w-32 [animation-delay:-28s] @2xl:w-48" />
          <Cloud className="top-[52%] w-24 opacity-60 [animation-delay:-70s] @2xl:w-36" />
        </div>

        <div className="absolute inset-x-0 top-0 bottom-(--dock)">
          {/* The path of the day, bright where the sun has been. */}
          <Arc className="opacity-35" />
          <Arc className="opacity-90 [clip-path:inset(0_calc(100%-var(--x))_0_0)]" />

          <div
            className={cn(orbit, "size-72 rounded-full @2xl:size-[34rem]")}
            style={{ background: `radial-gradient(closest-side, ${glows[mood]}, transparent)` }}
          />
          <div className={orbit}>
            {daylight ? (
              <span className="relative grid size-8 place-items-center @2xl:size-11">
                <span className="absolute -inset-2.5 rounded-full bg-white/25 motion-safe:animate-mahtab-breathe" />
                <span className="absolute inset-0 rounded-full bg-radial from-white to-[#ffe9b0]" />
              </span>
            ) : (
              <RamadanMoon day={moonDay} className="size-9 drop-shadow-[0_0_14px_rgb(255_240_200/0.6)] @2xl:size-12" />
            )}
          </div>

          <City className={haze[mood]} />
        </div>

        {/* Glossy water: it blurs the reflections, and its sheen follows the sun. */}
        <div
          className={cn(
            "absolute inset-x-0 bottom-0 h-[calc(var(--dock)+2.5rem)] [mask-image:linear-gradient(transparent,#000_45%)] backdrop-blur-[6px] backdrop-saturate-150 transition-colors duration-1000",
            waters[mood]
          )}
        />
        <div className="absolute inset-x-0 bottom-0 h-[calc(var(--dock)+2.5rem)] bg-[radial-gradient(38%_50%_at_var(--x)_50%,rgb(255_240_215/0.26),transparent)]" />
      </div>
      <div className="absolute inset-x-0 top-0 bottom-(--dock)">{children}</div>
      <div className="absolute inset-x-0 bottom-0 px-2 pb-4 @2xl:px-6 @2xl:pb-6">{dock}</div>
    </div>
  )
}

/**
 * Moves the sun along its arc by setting `--x` and `--y` on the scene. The first paint and any
 * jump in time sweep into place; the ordinary once-a-second step is applied directly.
 */
function useSweep(scene: React.RefObject<HTMLDivElement | null>, progress: number, daylight: boolean) {
  const state = React.useRef({ value: 0, target: progress, daylight, frame: 0 })

  React.useEffect(() => {
    const now = state.current
    now.target = progress
    const place = (value: number) => {
      now.value = value
      const angle = Math.PI * (1 - value)
      scene.current?.style.setProperty("--x", `${50 + 43 * Math.cos(angle)}%`)
      scene.current?.style.setProperty("--y", `${76 - 57 * Math.sin(angle)}%`)
    }

    if (now.daylight !== daylight) {
      // A new body rises: start again from the horizon.
      now.daylight = daylight
      now.value = 0
      cancelAnimationFrame(now.frame)
      now.frame = 0
    }
    if (now.frame) return
    if (Math.abs(progress - now.value) < 0.01 || matchMedia("(prefers-reduced-motion: reduce)").matches) return place(progress)

    const from = now.value
    let start: number | undefined
    const step = (time: number) => {
      start ??= time
      const t = Math.min(1, (time - start) / 2200)
      place(from + (now.target - from) * (1 - (1 - t) ** 3))
      now.frame = t < 1 ? requestAnimationFrame(step) : 0
    }
    now.frame = requestAnimationFrame(step)
  }, [scene, progress, daylight])

  React.useEffect(() => {
    const now = state.current
    return () => {
      cancelAnimationFrame(now.frame)
      now.frame = 0
    }
  }, [])
}

/** Same ellipse as `useSweep`, stretched to the scene. */
function Arc({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("absolute inset-0 size-full fill-none stroke-white", className)}>
      <path d="M7 76A43 57 0 0 1 93 76" strokeWidth="1.5" strokeDasharray="1 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

function Cloud({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 40" className={cn("absolute left-0 fill-white/25 motion-safe:animate-mahtab-drift", className)}>
      <path d="M14 38a12 12 0 0 1 2-23 18 18 0 0 1 33-6 14 14 0 0 1 22 5 13 13 0 0 1 21 4 10 10 0 0 1 14 20z" />
    </svg>
  )
}

/** Dome and two minarets standing on y=0. */
const mosque =
  "M-58 0v-30h16v-10h12c0-22 16-30 30-44 14 14 30 22 30 44h12v10h16V0zM-1-84v-12h2v12zM-72 0v-78h-3v-5h4v-18l5-14 5 14v18h4v5h-3V0zM60 0v-78h-3v-5h4v-18l5-14 5 14v18h4v5h-3V0z"
const farTown =
  "M0 0v-26h50v-14h40v10h36v-24c0-14 11-18 18-26 7 8 18 12 18 26v24h44v-18h34v-30h8l3-12 3 12h8v44h60v-20h42v12h58v-26h36v18h70v-14h44v22h60v-32c0-13 10-17 17-25 7 8 17 12 17 25v18h52v-24h9l3-13 3 13h9v28h58v-18h46v12h66v-22h40v16h54v14H1200V0z"
const nearTown = "M0 0v-14h96v-12h54v8h88v-14h42v14h120V0zM660 0v-18h70v-12h64v8h92v-16h48v14h110v-12h50v20H1200V0z"

function City({ className }: { className: string }) {
  const town = (
    <>
      <path d={farTown} className="fill-current" />
      <g className="fill-[#12122f]">
        <path d={nearTown} />
        <path d="M380 0v-10h320V0z" />
        <path d={mosque} transform="translate(690 -4) scale(.8)" />
        <path d={mosque} transform="translate(300 0) scale(.5)" />
        <path d={mosque} transform="translate(1040 0) scale(.6)" />
      </g>
    </>
  )
  return (
    <>
      <div className="absolute inset-x-0 top-[87%] -bottom-(--dock) bg-[#12122f]/45" />
      <svg
        viewBox="0 0 1200 180"
        preserveAspectRatio="xMidYMax slice"
        className={cn("absolute inset-x-0 bottom-0 h-[46%] w-full overflow-visible transition-colors duration-1000", className)}
      >
        <g transform="translate(0 130)">
          {town}
          <g transform="scale(1 -.8)" className="opacity-35">
            {town}
          </g>
        </g>
      </svg>
      {/* Light on the water, below the sun. */}
      <div className="absolute top-[88%] left-(--x) -translate-x-1/2">
        {[36, 22, 46, 16, 54, 28, 64, 20, 40].map((width, index) => (
          <span
            key={width}
            className="mx-auto mt-1.5 block h-0.5 rounded-full bg-[#fff1cf]/60 motion-safe:animate-mahtab-shimmer"
            style={{ width, animationDelay: `${index * -1.7}s` }}
          />
        ))}
      </div>
    </>
  )
}
