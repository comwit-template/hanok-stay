'use client'

import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@comwit/ui/icons'
import { addDays, daysFrom, kstToday, monthLabel, monthOf, WEEKDAYS, weekday, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { adminCard } from '@/services/admin/_components'
import { useAdminBooking } from '@/services/admin/state/booking'
import { useAdminCalendar, type AdminNight } from '@/services/admin/state/calendar'
import { STATUS_STYLE } from './status-chip'

const SPAN = 21

type Run = { from: number; length: number; night: AdminNight }
/** 이어진 밤을 막대 하나로 묶는다. 예약은 예약끼리, 막은 날은 막은 날끼리. */
function runsOf(nights: AdminNight[]): Run[] {
  const runs: Run[] = []
  nights.forEach((night, index) => {
    const before = runs.at(-1)
    const key = ({ booking, blocked }: AdminNight) => booking?.id ?? (blocked === null ? null : `막음 ${blocked}`)
    if (key(night) === null) return
    if (before && before.from + before.length === index && key(before.night) === key(night)) before.length += 1
    else runs.push({ from: index, length: 1, night })
  })
  return runs
}

/** 객실마다 한 줄, 하루가 한 칸인 예약 달력. 막대를 누르면 예약이 열린다. */
export function Timeline() {
  const [from, setFrom] = useState<Day>(() => kstToday())
  const calendar = useAdminCalendar((state) => ({ nights: state.nights.load({ from, to: addDays(from, SPAN) }) }))
  const booking = useAdminBooking((state) => ({ actions: state.actions }))
  const data = calendar.nights.data
  const days = data?.rooms[0]?.nights.map(({ day }) => day) ?? daysFrom(from, addDays(from, SPAN))
  const columns = { gridTemplateColumns: `6rem repeat(${days.length}, minmax(2.75rem, 1fr))` }
  return (
    <section aria-label="예약 달력" className={cn(adminCard, 'overflow-hidden')}>
      <div className="flex items-center justify-between px-5 py-3">
        <h2 className="text-title-md">{monthLabel(monthOf(days[0]))}{monthOf(days[0]) === monthOf(days.at(-1)!) ? '' : ` – ${Number(days.at(-1)!.slice(5, 7))}월`}</h2>
        <div className="flex items-center gap-1">
          <Button type="button" variant="ghost" className="size-11 p-0" onClick={() => setFrom(addDays(from, -14))} aria-label="두 주 앞으로"><ChevronLeftIcon className="size-5" /></Button>
          <Button type="button" variant="outline" className="h-10 bg-card" onClick={() => setFrom(kstToday())}>오늘</Button>
          <Button type="button" variant="ghost" className="size-11 p-0" onClick={() => setFrom(addDays(from, 14))} aria-label="두 주 뒤로"><ChevronRightIcon className="size-5" /></Button>
        </div>
      </div>
      {calendar.nights.isError ? <p role="alert" className="px-5 pb-5 text-body text-destructive">{calendar.nights.error}</p> : null}
      {data ? (
        <div className="overflow-x-auto border-t border-border">
          <div className="min-w-max lg:min-w-0">
            <div className="grid border-b border-border text-center text-caption" style={columns}>
              <span className="sticky left-0 z-raised bg-card" />
              {days.map((day) => (
                <span key={day} className={cn('py-2 tabular-nums', day === data.today && 'bg-primary-surface font-semibold text-primary-surface-foreground')}>
                  <span className={cn('block', weekday(day) === 0 || weekday(day) === 6 ? 'text-primary' : 'text-muted-foreground')}>{WEEKDAYS[weekday(day)]}</span>
                  <span className="text-label">{Number(day.slice(8))}</span>
                </span>
              ))}
            </div>
            {data.rooms.map((room) => (
              <div key={room.id} className="relative grid h-16 items-center border-b border-border last:border-b-0" style={columns}>
                <span className="sticky left-0 z-raised flex h-full items-center bg-card px-5 text-label font-semibold">{room.name}</span>
                {room.nights.map(({ day }, index) => (
                  <span key={day} style={{ gridColumn: index + 2, gridRow: 1 }} className={cn('h-full border-l border-border/60', day === data.today && 'bg-primary-surface/60')} />
                ))}
                {runsOf(room.nights).map(({ from: start, length, night }) => {
                  const place = { gridColumn: `${start + 2} / span ${length}`, gridRow: 1 }
                  return night.booking ? (
                    <Button
                      key={night.day}
                      type="button"
                      variant="plain"
                      size="none"
                      style={place}
                      onClick={() => booking.actions.open(night.booking!.id)}
                      className={cn('z-[1] mx-0.5 h-10 min-w-0 justify-start overflow-hidden rounded-control px-1.5 text-caption font-semibold', STATUS_STYLE[night.booking.status])}
                    >
                      <span className="truncate">{night.booking.name}</span>
                    </Button>
                  ) : (
                    <span key={night.day} style={place} title={night.blocked || '막은 날'} className="z-[1] mx-0.5 flex h-10 items-center overflow-hidden rounded-control bg-[repeating-linear-gradient(135deg,var(--fill)_0_5px,transparent_5px_10px)] px-0.5 text-[0.6875rem] text-muted-foreground">
                      <span className="truncate bg-card px-1">{night.blocked || '막음'}</span>
                    </span>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      ) : calendar.nights.isError ? null : <Skeleton className="m-5 h-52" />}
    </section>
  )
}
