"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"
import moment from "moment"
import { cn } from "../../lib/utils"
import { Button } from "../../components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "../../components/ui/popover"
import { Input } from "../../components/ui/input"

export function DateRangePicker({ className, onChange }) {
  const [date, setDate] = React.useState({
    from: undefined,
    to: undefined,
  })

  const handleFromDateChange = (e) => {
    const fromDate = e.target.value ? moment(e.target.value).startOf('day').toDate() : undefined
    const newRange = { ...date, from: fromDate }
    setDate(newRange)
    onChange?.(newRange)
  }

  const handleToDateChange = (e) => {
    const toDate = e.target.value ? moment(e.target.value).endOf('day').toDate() : undefined
    const newRange = { ...date, to: toDate }
    setDate(newRange)
    onChange?.(newRange)
  }

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-[300px] justify-start text-left font-normal",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {moment(date.from).format("MMM DD, YYYY")} - {moment(date.to).format("MMM DD, YYYY")}
                </>
              ) : (
                moment(date.from).format("MMM DD, YYYY")
              )
            ) : (
              <span>Pick a date range</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[300px] p-4" align="start">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <div className="grid gap-1">
                <label htmlFor="from" className="text-sm font-medium">
                  From Date
                </label>
                <Input
                  id="from"
                  type="date"
                  value={date.from ? moment(date.from).format("YYYY-MM-DD") : ""}
                  onChange={handleFromDateChange}
                  max={date.to ? moment(date.to).format("YYYY-MM-DD") : undefined}
                />
              </div>
              <div className="grid gap-1">
                <label htmlFor="to" className="text-sm font-medium">
                  To Date
                </label>
                <Input
                  id="to"
                  type="date"
                  value={date.to ? moment(date.to).format("YYYY-MM-DD") : ""}
                  onChange={handleToDateChange}
                  min={date.from ? moment(date.from).format("YYYY-MM-DD") : undefined}
                />
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
