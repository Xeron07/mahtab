"use client"

import * as React from "react"
import { CalendarDays, Moon, Sunset } from "lucide-react"
import { useMahtab, useMahtabSnapshot } from "mahtab/react"

import { RamadanCalendar, RamadanMiniCalendar } from "@/components/ramadan-calendar"
import { RamadanSky } from "@/components/ramadan-sky"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

type ButtonProps = React.ComponentProps<typeof Button>

/** The dialog supplies the frame, so the card inside drops its own. */
const bare = "max-w-none border-0 bg-transparent shadow-none ring-0"

function Popup({
  title,
  className,
  button,
  children,
}: {
  title: string
  className?: string
  button: ButtonProps
  children: React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button type="button" aria-haspopup="dialog" {...button} onClick={() => setOpen(true)} />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className={cn(
            "max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto p-0 [&>button]:text-white [&_[data-slot=calendar-header]]:pe-9",
            className
          )}
        >
          <DialogHeader className="sr-only">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{title}</DialogDescription>
          </DialogHeader>
          {children}
        </DialogContent>
      </Dialog>
    </>
  )
}

/** Button that opens the calendar; `mini` opens the compact one. Takes any Button prop. */
export function RamadanCalendarButton({ mini = false, children, ...button }: ButtonProps & { mini?: boolean }) {
  const title = useMahtab()?.format.labels.calendar ?? "Ramadan calendar"
  return (
    <Popup
      title={title}
      className={mini ? "sm:max-w-xs" : "sm:max-w-4xl"}
      button={{
        ...button,
        children: children ?? (
          <>
            <CalendarDays aria-hidden="true" />
            {title}
          </>
        ),
      }}
    >
      {mini ? <RamadanMiniCalendar className={bare} /> : <RamadanCalendar className={bare} />}
    </Popup>
  )
}

/** Button that shows the next sehri or iftar time and opens the countdown. */
export function RamadanTimesButton({ children, ...button }: ButtonProps) {
  const mahtab = useMahtab()
  const next = useMahtabSnapshot()?.fasting.next
  const labels = mahtab?.format.labels
  const title = labels ? `${labels.sehri} & ${labels.iftar}` : "Sehri & Iftar"
  const label =
    mahtab && labels && next ? `${next.name === "sehri" ? labels.sehriEnds : labels.iftarAt} ${mahtab.format.time(next.at)}` : title
  const Icon = next?.name === "sehri" ? Moon : Sunset
  return (
    <Popup
      title={title}
      className="sm:max-w-md"
      button={{
        ...button,
        children: children ?? (
          <>
            <Icon aria-hidden="true" />
            {label}
          </>
        ),
      }}
    >
      <RamadanSky className={cn(bare, "[&_[data-slot=sky-header]]:pe-14")} />
    </Popup>
  )
}
