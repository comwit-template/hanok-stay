'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { dayLabel, quote, shortDay } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { won, type Room } from '@/lib/stay'
import { Moon, useNights, type StayPick } from '@/services/app/_components'

/** 넓은 화면은 옆에, 휴대폰은 엄지가 닿는 아래에 붙는다. */
export function ReserveBar({ room, pick }: { room: Room; pick: StayPick }) {
  const rooms = useMemo(() => [room], [room])
  const { nights } = useNights(rooms)
  const { start, end } = pick
  const price = nights?.[0] && start && end ? quote(room, nights[0].nights, { start, end }, room.basePeople) : null
  const href = price ? `/reserve?in=${start}&out=${end}&room=${room.slug}&step=people` : '#dates'
  const action = (
    <Button asChild className="h-13 w-full px-6 text-body">
      <Link href={href}>{price ? '예약하기' : start ? '나가는 날 고르기' : '날짜 고르기'}</Link>
    </Button>
  )
  return (
    <>
      <aside aria-label="고른 날짜" className="hidden self-start bg-card p-7 lg:sticky lg:top-24 lg:block">
        <p className="text-label text-muted-foreground">하룻밤</p>
        <p className="mt-1 text-title-lg font-semibold tabular-nums">{won(room.fromPrice)}<span className="text-label font-normal text-muted-foreground"> 부터</span></p>
        <dl className="mt-6 divide-y divide-border border-y border-border text-body">
          {([['들어오는 날', start], ['나가는 날', end]] as const).map(([name, day]) => (
            <div key={name} className="flex min-h-13 items-center justify-between">
              <dt className="text-label text-muted-foreground">{name}</dt>
              <dd className="flex items-center gap-2 tabular-nums">{day ? dayLabel(day) : '–'}{day && name === '들어오는 날' ? <Moon day={day} className="size-5" /> : null}</dd>
            </div>
          ))}
        </dl>
        {price ? (
          <p className="mt-5 flex items-baseline justify-between"><span className="text-label">{price.nights}박, {room.basePeople}명</span><span className="text-title-lg font-semibold tabular-nums">{won(price.total)}</span></p>
        ) : null}
        <div className="mt-5">{action}</div>
      </aside>
      <div className="fixed inset-x-0 bottom-0 z-appbar flex items-center gap-4 border-t border-border bg-card px-5 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <p className="min-w-0 flex-1 leading-tight">
          <span className="block text-caption text-muted-foreground tabular-nums">{start ? `${shortDay(start)} – ${end ? `${shortDay(end)}, ${price?.nights}박` : ''}` : '하룻밤'}</span>
          <span className="text-title-md font-semibold whitespace-nowrap tabular-nums">{price ? won(price.total) : `${won(room.fromPrice)}부터`}</span>
        </p>
        <div className="w-40 shrink-0">{action}</div>
      </div>
    </>
  )
}
