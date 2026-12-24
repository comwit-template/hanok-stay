'use client'

import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@comwit/ui/icons'
import { addMonths, kstToday, monthDays, monthLabel, monthOf, WEEKDAYS, weekday, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { SegmentedControl } from '@/lib/components/ui/segmented-control'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { shortWon } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { AdminPage, AdminPageHeader, adminCard } from '@/services/admin/_components'
import { useAdminCalendar, type AdminNight } from '@/services/admin/state/calendar'
import { DayEditor } from './day-editor'

/** 날짜를 여러 개 고른 뒤 가격을 바꾸거나 막는다. 요일마다의 가격은 객실에서 정한다. */
export default function AdminPrices() {
  const [month, setMonth] = useState(() => monthOf(kstToday()))
  const [picked, setPicked] = useState<{ roomId: string | null; days: Day[] }>({ roomId: null, days: [] })
  const calendar = useAdminCalendar((state) => ({ nights: state.nights.load({ from: `${month}-01`, to: `${addMonths(month, 1)}-01` }) }))
  const { data, isError, error } = calendar.nights
  const room = data?.rooms.find(({ id }) => id === picked.roomId) ?? data?.rooms[0]
  const move = (count: number) => {
    setMonth(addMonths(month, count))
    setPicked((now) => ({ ...now, days: [] }))
  }
  const toggle = (day: Day) => setPicked((now) => ({ ...now, days: now.days.includes(day) ? now.days.filter((other) => other !== day) : [...now.days, day].sort() }))
  const pickWhere = (match: (night: AdminNight) => boolean) =>
    setPicked((now) => ({ ...now, days: room!.nights.filter((night) => night.day >= data!.today && match(night)).map(({ day }) => day) }))

  return (
    <AdminPage width="6xl">
      <AdminPageHeader title="가격과 막기" />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      {data && room ? (
        <>
          <SegmentedControl aria-label="객실" size="md" options={data.rooms.map(({ id, name, active }) => ({ value: id, label: active ? name : `${name} (숨김)` }))} value={room.id} onValueChange={(roomId) => setPicked({ roomId, days: [] })} />
          <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
            <section className={cn(adminCard, 'p-4 sm:p-6')}>
              <div className="flex items-center justify-between">
                <h2 className="text-title-lg">{monthLabel(month)}</h2>
                <div className="flex">
                  <Button type="button" variant="ghost" className="size-11 p-0" onClick={() => move(-1)} aria-label="앞 달"><ChevronLeftIcon className="size-5" /></Button>
                  <Button type="button" variant="ghost" className="size-11 p-0" onClick={() => move(1)} aria-label="다음 달"><ChevronRightIcon className="size-5" /></Button>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-7 pb-2 text-center text-caption text-muted-foreground">{WEEKDAYS.map((name) => <span key={name}>{name}</span>)}</div>
              <div className="grid grid-cols-7 gap-1" aria-busy={calendar.nights.isFetching}>
                {monthDays(month).map((day, index) => {
                  const night = room.nights[index]
                  return <NightCell key={day} night={night?.day === day ? night : undefined} day={day} past={day < data.today} on={picked.days.includes(day)} onToggle={toggle} />
                })}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button type="button" variant="outline" className="h-10 bg-card" onClick={() => pickWhere(({ day }) => [5, 6].includes(weekday(day)))}>금·토 고르기</Button>
                <Button type="button" variant="outline" className="h-10 bg-card" onClick={() => pickWhere(() => true)}>이 달 모두 고르기</Button>
                {picked.days.length ? <Button type="button" variant="ghost" className="h-10" onClick={() => setPicked((now) => ({ ...now, days: [] }))}>고른 날 비우기</Button> : null}
              </div>
            </section>
            <DayEditor key={`${room.id}${picked.days.join()}`} room={room} days={picked.days} onDone={() => setPicked((now) => ({ ...now, days: [] }))} />
          </div>
        </>
      ) : isError ? null : <Skeleton className="h-[34rem] w-full rounded-card" />}
    </AdminPage>
  )
}

function NightCell({ night, day, past, on, onToggle }: { night?: AdminNight; day: Day; past: boolean; on: boolean; onToggle(day: Day): void }) {
  const note = night?.booking ? night.booking.name : night?.blocked !== null && night?.blocked !== undefined ? night.blocked || '막음' : night?.state === 'closed' ? '쉬는 요일' : ''
  return (
    <Button
      type="button"
      variant="plain"
      size="none"
      disabled={past || !night}
      aria-pressed={on}
      onClick={() => onToggle(day)}
      style={day.endsWith('-01') ? { gridColumnStart: weekday(day) + 1 } : undefined}
      className={cn(
        'flex h-16 min-w-0 flex-col items-stretch justify-start gap-0 rounded-control p-1.5 text-left ring-1 ring-inset sm:h-20 sm:p-2.5',
        on ? 'bg-primary-surface ring-2 ring-primary' : 'ring-border hover:ring-input',
        !on && note && !night?.booking && 'bg-[repeating-linear-gradient(135deg,var(--surface-subtle)_0_5px,transparent_5px_10px)]',
        !on && night?.booking && 'bg-secondary',
      )}
    >
      <span className="flex items-center justify-between text-caption tabular-nums">
        {Number(day.slice(8))}
        {night?.special ? <span aria-label="따로 정한 가격" className="size-1.5 rounded-full bg-primary" /> : null}
      </span>
      <span className={cn('mt-auto truncate text-[0.75rem] font-semibold tabular-nums sm:text-label', note && 'text-muted-foreground line-through decoration-1')}>{night ? shortWon(night.price) : ''}</span>
      <span className="truncate text-[0.6875rem] text-muted-foreground sm:text-caption">{note}</span>
    </Button>
  )
}
