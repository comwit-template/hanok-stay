'use client'

import Link from 'next/link'
import { addDays, arrivalNights, dayLabel, WEEKDAYS, weekday } from '@/lib/booking'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { focusRing } from '@/lib/interaction'
import { nightNote, shortWon, type Room } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { container, Moon, useNights } from '@/services/app/_components'

const NIGHTS = 14

/** 앞으로 두 주의 밤. 그날의 달과 가장 낮은 값을 보고 바로 예약으로 간다. */
export function NightStrip({ rooms }: { rooms: Room[] }) {
  const { today, nights, failed } = useNights(rooms)
  if (failed) return null
  const strip = nights && today ? arrivalNights(nights, today).slice(0, NIGHTS) : null
  return (
    <section aria-label="2주간의 1박 최저 요금" className="border-b border-border bg-card">
      <p className={cn(container, 'pt-4 text-label text-soft-foreground lg:text-center')}>
        <strong className="font-semibold">1박 최저 요금</strong> · 체크인 날짜를 선택해 주세요.
      </p>
      <div className="mx-auto max-w-[1280px] lg:px-8">
        <ul className="no-scrollbar flex snap-x snap-proximity scroll-px-5 overflow-x-auto px-5 lg:grid lg:grid-cols-14 lg:px-0">
          {strip
            ? strip.map((night) => {
                const free = night.state === 'open'
                const label = night.day === today ? '오늘' : night.day === addDays(today!, 1) ? '내일' : WEEKDAYS[weekday(night.day)]
                const body = (
                  <>
                    <span className="text-caption text-muted-foreground">{label}</span>
                    <span className="mt-0.5 font-serif text-[1.375rem] leading-none tabular-nums">{Number(night.day.slice(8))}</span>
                    <Moon day={night.day} className="mt-3 size-8" />
                    <span className={cn('mt-3 text-label tabular-nums', free && 'font-semibold')}>{nightNote(night)}</span>
                  </>
                )
                const cell = 'flex min-w-[4.25rem] snap-start flex-col items-center py-5 lg:min-w-0 lg:py-6'
                return (
                  <li key={night.day} className="shrink-0">
                    {free ? (
                      <Link href={`/reserve?in=${night.day}`} aria-label={`${dayLabel(night.day)} 체크인, 1박 ${shortWon(night.price)} 원부터`} className={cn(cell, 'transition-colors hover:bg-secondary', focusRing)}>
                        {body}
                      </Link>
                    ) : (
                      <span className={cn(cell, 'text-subtle-foreground [&_svg]:opacity-40')}>{body}</span>
                    )}
                  </li>
                )
              })
            : Array.from({ length: NIGHTS }, (_, index) => (
                <li key={index} className="flex min-w-[4.25rem] shrink-0 flex-col items-center py-5 lg:min-w-0 lg:py-6">
                  <Skeleton className="h-4 w-5" />
                  <Skeleton className="mt-1 h-5.5 w-6" />
                  <Skeleton className="mt-3 size-8 rounded-full" />
                  <Skeleton className="mt-3 h-[1.375rem] w-9" />
                </li>
              ))}
        </ul>
      </div>
    </section>
  )
}
