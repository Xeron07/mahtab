"use client"

import * as React from "react"
import { useMahtab, useMahtabReminders, type ReminderMessage } from "mahtab/react"
import { toast } from "sonner"

import { RamadanMoon } from "@/components/ramadan-moon"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { cn } from "@/lib/utils"

/** The sky at each moment; prayers use the night one. */
const skies: Record<string, string> = {
  sehri: "from-[#131b47] to-[#c98fa0]",
  iftar: "from-[#2c1d55] via-[#97406f] to-[#f8a467]",
}

/**
 * Soft reminders as toasts, hard ones as an alert dialog. Render it once, with
 * shadcn's `<Toaster />` somewhere on the page. Timing is set in the provider's options.
 */
export function RamadanReminders() {
  const mahtab = useMahtab()
  const [message, setMessage] = React.useState<ReminderMessage | null>(null)
  const [open, setOpen] = React.useState(false)

  useMahtabReminders((next) => {
    if (next.reminder.level === "soft") {
      toast(next.title, {
        id: next.reminder.id,
        description: next.detail,
        icon: <RamadanMoon day={next.reminder.day.ramadanDay ?? 4} />,
        duration: 20_000,
      })
    } else {
      setMessage(next)
      setOpen(true)
    }
  })

  // The message stays while the dialog animates out.
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="gap-0 overflow-hidden p-0 sm:max-w-sm">
        <div
          className={cn(
            "grid h-36 place-items-center bg-linear-to-b",
            skies[message?.reminder.event ?? ""] ?? "from-[#0b1430] to-[#4d6f9c]"
          )}
        >
          <RamadanMoon day={message?.reminder.day.ramadanDay ?? 4} className="size-16 drop-shadow-[0_0_20px_rgb(255_240_200/0.5)]" />
        </div>
        <AlertDialogHeader className="place-items-center p-6 text-center sm:place-items-center! sm:text-center!">
          <AlertDialogTitle className="text-2xl">{message?.title}</AlertDialogTitle>
          <AlertDialogDescription className="text-base">{message?.detail}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="px-6 pb-6">
          <AlertDialogAction className="w-full" onClick={() => setOpen(false)}>
            {mahtab?.format.labels.gotIt}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
