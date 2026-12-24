'use client'

import { useMemo, useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@comwit/ui/icons'
import {
  addDays, arrivalNights, canStart, canStay, dayLabel, mergeNights, monthDays, monthLabel, monthOf, monthsBetween, moonLabel, moonName, WEEKDAYS, weekday,
  type Day, type Night, type RoomNights,
} from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { focusRing } from '@/lib/interaction'
import { nightNote, won } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { Moon } from './moon'

export type StayPick = { start: Day | null; end: Day | null }

/**
 * 밤마다의 값과 마감이 보이는 달력. 들어오는 날, 나가는 날을 차례로 누른다.
 * 들어올 수 없는 날은 첫 화면과 똑같이 마감으로 적고, 들어오는 날을 고른 뒤에는 이어서 묵을 수 있는 밤의 값을 보여 준다.
 * rooms 에 여러 방을 넣으면 그 가운데 가장 낮은 값을 보여 주고, 한 방이라도 되는 날만 누를 수 있다.
 * stacked 면 휴대폰에서 달을 넘기지 않고 아래로 이어서 본다.
 */
export function StayCalendar({ rooms, today, value, onChange, stacked }: { rooms: RoomNights[]; today: Day; value: StayPick; onChange(value: StayPick): void; stacked?: boolean }) {
  const nights = useMemo(() => mergeNights(rooms), [rooms])
  const byDay = useMemo(() => new Map(nights.map((night) => [night.day, night])), [nights])
  const arrivals = useMemo(() => new Map(arrivalNights(rooms, today).map((night) => [night.day, night])), [rooms, today])
  const last = nights.at(-1)?.day ?? today
  const months = monthsBetween(today, addDays(last, 1))
  const [shown, setShown] = useState(() => Math.max(0, months.indexOf(monthOf(value.start ?? today))))
  const page = Math.min(shown, months.length - 1)
  const choosingEnd = value.start !== null && value.end === null

  const canLeave = (day: Day) => choosingEnd && day > value.start! && canStay(rooms, { start: value.start!, end: day }, today)
  const lastLeave = value.end ?? nights.map(({ day }) => addDays(day, 1)).findLast(canLeave) ?? null
  const nightOn = (day: Day) => (value.start && lastLeave && day >= value.start && day < lastLeave ? byDay : arrivals).get(day)
  function pick(day: Day) {
    if (canLeave(day)) onChange({ start: value.start, end: day })
    else if (canStart(rooms, day, today)) onChange({ start: day, end: null })
  }

  /** 화살표로 하루씩, 위아래로 한 주씩 옮긴다. 누를 수 없는 날은 건너뛴다. */
  function move(event: React.KeyboardEvent<HTMLElement>) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key]
    const from = (event.target as HTMLElement).dataset.day
    if (!step || !from) return
    event.preventDefault()
    for (let day = addDays(from, step); day >= today && day <= addDays(last, 1); day = addDays(day, step)) {
      const next = event.currentTarget.querySelector<HTMLButtonElement>(`button[data-day="${day}"]:not(:disabled)`)
      if (!next) continue
      if (!next.offsetParent) setShown(months.indexOf(monthOf(day)))
      requestAnimationFrame(() => next.focus())
      return
    }
  }

  return (
    <div onKeyDown={move} className="relative">
      <div className={cn('absolute top-0 right-0 z-raised flex', stacked && 'hidden lg:flex')}>
        <Button type="button" variant="ghost" className="size-11 p-0" disabled={page === 0} onClick={() => setShown(page - 1)} aria-label="앞 달">
          <ChevronLeftIcon className="size-5" />
        </Button>
        <Button type="button" variant="ghost" className="size-11 p-0" disabled={page === months.length - 1} onClick={() => setShown(page + 1)} aria-label="다음 달">
          <ChevronRightIcon className="size-5" />
        </Button>
      </div>
      <div className={cn('grid gap-x-12 gap-y-10 lg:grid-cols-2', months.length === 1 && 'lg:grid-cols-1')}>
        {months.map((month, index) => (
          <section
            key={month}
            aria-label={monthLabel(month)}
            className={cn(
              index === page ? 'block' : index === page + 1 ? cn('lg:block', stacked ? 'block' : 'hidden') : cn('lg:hidden', stacked ? 'block' : 'hidden'),
            )}
          >
            <h3 className="flex h-11 items-center font-serif text-[1.25rem] font-normal">{monthLabel(month)}</h3>
            <div aria-hidden="true" className="mt-1 grid grid-cols-7 border-b border-border pb-2 text-center text-caption text-muted-foreground">
              {WEEKDAYS.map((name) => <span key={name}>{name}</span>)}
            </div>
            <div className="mt-2 grid grid-cols-7 gap-y-1">
              {shownDays(month, today).map((day, position) => (
                <DayCell
                  key={day}
                  day={day}
                  column={position === 0 ? weekday(day) + 1 : undefined}
                  night={nightOn(day)}
                  past={day < today}
                  leaving={canLeave(day)}
                  enabled={canLeave(day) || canStart(rooms, day, today)}
                  dimmed={choosingEnd && day > value.start! && !canLeave(day)}
                  value={value}
                  onPick={pick}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

/** 이번 달은 이번 주부터 보여 준다. 다 지나간 주로 화면을 채우지 않는다. */
function shownDays(month: string, today: Day): Day[] {
  const sunday = addDays(today, -weekday(today))
  return monthDays(month).filter((day) => day >= sunday)
}

function DayCell({ day, column, night, past, leaving, enabled, dimmed, value, onPick }: {
  day: Day
  column?: number
  night?: Night
  past: boolean
  leaving: boolean
  enabled: boolean
  dimmed: boolean
  value: StayPick
  onPick(day: Day): void
}) {
  const { start, end } = value
  const edge = day === start || day === end
  const inside = start !== null && end !== null && day > start && day < end
  const open = night?.state === 'open'
  const full = !past && night !== undefined && !open
  // 찬 밤이라도 그날 아침에 나갈 수는 있다.
  const note = past || !night ? '' : day === end ? '나감' : day === start ? '들어옴' : leaving && !open ? '나가는 날' : nightNote(night)
  const moon = !past && moonName(day) === '보름'
  return (
    <button
      type="button"
      data-day={day}
      disabled={!enabled}
      aria-pressed={edge}
      onClick={() => onPick(day)}
      style={column ? { gridColumnStart: column } : undefined}
      aria-label={[dayLabel(day), leaving && !open ? '나가는 날로 고를 수 있어요' : open ? `1박 ${won(night.price)}` : full ? note : '', moon ? moonLabel(day) : ''].filter(Boolean).join(', ')}
      className={cn(
        'relative flex h-[4.25rem] flex-col items-center justify-start pt-1 text-center transition-colors duration-fast outline-none disabled:cursor-default',
        focusRing,
        'focus-visible:z-raised',
      )}
    >
      {inside || (edge && end) ? (
        <span aria-hidden="true" className={cn('absolute top-1 h-9 bg-primary-surface', inside ? 'inset-x-0' : day === start ? 'right-0 left-1/2' : 'right-1/2 left-0')} />
      ) : null}
      <span
        className={cn(
          'relative grid size-9 place-items-center rounded-full text-body tabular-nums',
          edge ? 'bg-primary font-semibold text-primary-foreground' : enabled ? 'font-medium hover:bg-accent' : '',
          past && 'text-subtle-foreground/60',
          full && !leaving && !edge && 'text-subtle-foreground line-through decoration-1',
          dimmed && !full && !edge && 'text-subtle-foreground',
        )}
      >
        {Number(day.slice(8))}
      </span>
      {moon ? <Moon day={day} className="pointer-events-none absolute top-0 right-[8%] size-3.5" /> : null}
      <span className={cn('text-[0.75rem] leading-4 tabular-nums', edge ? 'font-semibold text-primary' : full && !leaving ? 'text-subtle-foreground' : dimmed ? 'text-subtle-foreground' : 'text-soft-foreground')}>
        {note}
      </span>
    </button>
  )
}

/** 달력을 기다리는 동안의 자리. 한 달 높이가 실제와 같다. */
export function CalendarBones() {
  return (
    <div className="grid gap-x-12 lg:grid-cols-2" aria-hidden="true">
      {[0, 1].map((index) => (
        <div key={index} className={cn('h-[28.5rem] animate-pulse bg-secondary/60', index && 'hidden lg:block')} />
      ))}
    </div>
  )
}
