import * as React from "react"
import { Bell, BellRing, CalendarRange } from "lucide-react"
import type { Locale } from "mahtab"
import { MahtabProvider, useMahtab } from "mahtab/react"

import { PrayerTimes } from "@/components/prayer-times"
import { RamadanCalendar, RamadanMiniCalendar } from "@/components/ramadan-calendar"
import { RamadanCalendarButton, RamadanTimesButton } from "@/components/ramadan-dialogs"
import { RamadanReminders } from "@/components/ramadan-reminders"
import { RamadanSky } from "@/components/ramadan-sky"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Toaster } from "@/components/ui/sonner"

const moments = {
  "": "Right now",
  "2027-02-20T04:20:00": "20 Feb, before sehri ends",
  "2027-02-20T12:40:00": "20 Feb, midday",
  "2027-02-20T17:30:00": "20 Feb, before iftar",
  "2027-02-20T21:30:00": "20 Feb, after iftar",
}

type Theme = "light" | "dark"
const systemTheme = (): Theme =>
  (document.documentElement.dataset.theme as Theme | undefined) ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")

export function App() {
  const [locale, setLocale] = React.useState<Locale>("en")
  const [theme, setTheme] = React.useState<Theme>(systemTheme)
  const [palette, setPalette] = React.useState("moonlight")
  const [moment, setMoment] = React.useState("2027-02-20T17:30:00")
  // A simulated clock that keeps running from the chosen Dhaka moment.
  const shift = React.useMemo(() => (moment ? new Date(`${moment}+06:00`).getTime() - Date.now() : 0), [moment])

  React.useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark")
    document.documentElement.classList.toggle("moonlight", palette === "moonlight")
  }, [theme, palette])

  return (
    <MahtabProvider options={{ location: "dhaka", locale, persist: false, now: () => new Date(Date.now() + shift) }}>
      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-8 sm:px-6 lg:gap-8 lg:py-12">
        <header className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight">Mahtab for shadcn/ui</h1>
            <p className="mt-1 text-lg text-muted-foreground">Ramadan components that take on your theme.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <NativeSelect aria-label="Moment" value={moment} onChange={(event) => setMoment(event.target.value)}>
              {Object.entries(moments).map(([value, label]) => (
                <NativeSelectOption key={value} value={value}>
                  {label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <NativeSelect aria-label="Language" value={locale} onChange={(event) => setLocale(event.target.value as Locale)}>
              <NativeSelectOption value="en">English</NativeSelectOption>
              <NativeSelectOption value="bn">বাংলা</NativeSelectOption>
            </NativeSelect>
            <NativeSelect aria-label="Palette" value={palette} onChange={(event) => setPalette(event.target.value)}>
              <NativeSelectOption value="moonlight">Moonlight</NativeSelectOption>
              <NativeSelectOption value="neutral">Neutral</NativeSelectOption>
            </NativeSelect>
            <Button type="button" variant="outline" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              {theme === "dark" ? "Light theme" : "Dark theme"}
            </Button>
          </div>
        </header>

        <RamadanSky />
        <PrayerTimes />

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8">
          <RamadanCalendar />
          <div className="grid gap-6">
            <RamadanMiniCalendar className="max-w-none" />
            <Card>
              <CardHeader>
                <CardTitle>Popups and reminders</CardTitle>
                <CardDescription>Try what your visitors will see.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2">
                <RamadanTimesButton />
                <RamadanCalendarButton variant="outline" />
                <RamadanCalendarButton mini variant="outline">
                  <CalendarRange aria-hidden="true" />
                  Mini calendar
                </RamadanCalendarButton>
                <PreviewButtons />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <RamadanReminders />
      <Toaster theme={theme} />
    </MahtabProvider>
  )
}

function PreviewButtons() {
  const mahtab = useMahtab()
  return (
    <>
      <Button type="button" variant="secondary" onClick={() => mahtab?.previewReminder("soft", "iftar")}>
        <Bell aria-hidden="true" />
        Soft reminder
      </Button>
      <Button type="button" variant="secondary" onClick={() => mahtab?.previewReminder("hard", "sehri")}>
        <BellRing aria-hidden="true" />
        Hard reminder
      </Button>
    </>
  )
}
