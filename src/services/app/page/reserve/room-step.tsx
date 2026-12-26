'use client'

import { dayLabel, quote } from '@/lib/booking'
import { CheckIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { won } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { pageTitle, Photo, type RoomCalendar } from '@/services/app/_components'
import type { Draft } from './use-draft'

/** 고른 날짜에 비어 있는 채만 보여 준다. */
export function RoomStep({ draft, nights, total }: { draft: Draft; nights: RoomCalendar[]; total: number }) {
  const { start, end, free, room: picked, go } = draft
  if (!start || !end) return null
  return (
    <>
      <h1 className={pageTitle}>{free.length === total ? '모든 객실 예약 가능' : `예약 가능한 객실 ${free.length}개`}</h1>
      <p className="mt-2 mb-7 text-body text-soft-foreground">체크인 {dayLabel(start)} · 체크아웃 {dayLabel(end)}</p>
      <ul className="space-y-4">
        {free.map((room) => {
          const on = picked?.id === room.id
          const price = quote(room, nights.find(({ id }) => id === room.id)!.nights, { start, end }, room.basePeople)
          return (
            <li key={room.id}>
              <Button
                type="button"
                variant="plain"
                size="none"
                aria-pressed={on}
                onClick={() => go({ room: room.slug, people: null })}
                className={cn('grid w-full grid-cols-[7.5rem_1fr] gap-4 bg-card text-left whitespace-normal ring-1 ring-inset sm:grid-cols-[15rem_1fr] sm:gap-7', on ? 'ring-2 ring-primary' : 'ring-border hover:ring-input')}
              >
                <Photo image={room.photos[0]} alt="" sizes="(min-width: 640px) 240px, 120px" className="size-full min-h-32 sm:min-h-44" />
                <span className="flex min-w-0 flex-col justify-center py-4 pr-4 sm:pr-7">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-serif text-[1.5rem] leading-tight font-light sm:text-[1.875rem]">{room.name}</span>
                    <span className={cn('grid size-7 shrink-0 place-items-center rounded-full border', on ? 'border-primary bg-primary text-primary-foreground' : 'border-input')}>
                      {on ? <CheckIcon className="size-4" /> : null}
                    </span>
                  </span>
                  <span className="mt-1 text-label font-normal text-soft-foreground">{room.tagline}</span>
                  <span className="mt-1 text-label font-normal text-muted-foreground">기준 {room.basePeople}명 · 최대 {room.maxPeople}명</span>
                  <span className="mt-3 text-title-md font-semibold tabular-nums">{won(price.total)}<span className="text-label font-normal text-muted-foreground"> / {price.nights}박</span></span>
                </span>
              </Button>
            </li>
          )
        })}
      </ul>
    </>
  )
}
