"use client"

import { useRouter, usePathname } from "next/navigation"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"

export function WorkoutDatePicker({ date }: { date: Date }) {
  const router = useRouter()
  const pathname = usePathname()

  function handleSelect(d: Date | undefined) {
    if (!d) return
    const params = new URLSearchParams()
    params.set("date", format(d, "yyyy-MM-dd"))
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-56 justify-start gap-2">
          <CalendarIcon className="size-4" />
          {format(date, "do MMM yyyy")}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={date}
          onSelect={handleSelect}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  )
}
