'use client'

import { dayLabel, daysFrom, type Quote } from '@/lib/booking'
import { won } from '@/lib/stay'
import { Moon, Photo } from '@/services/app/_components'
import { NextButton, type BarProps } from './next-bar'

/** 넓은 화면의 옆칸. 묵는 밤마다의 달을 함께 보여 준다. */
export function Summary(props: BarProps) {
  const { start, end, room, people } = props.draft
  return (
    <aside aria-label="고른 예약" className="hidden self-start bg-card lg:sticky lg:top-24 lg:block">
      {room ? <Photo image={room.photos[0]} alt="" sizes="352px" className="aspect-[16/9] w-full" /> : null}
      <div className="p-7">
        <p className="font-serif text-[1.5rem] font-light">{room ? room.name : '숙박 일정'}</p>
        {start ? (
          <p className="mt-2 text-body text-soft-foreground">{dayLabel(start)}{end ? ` – ${dayLabel(end)}` : '부터'}{room && people ? <span className="block">{people}명</span> : null}</p>
        ) : (
          <p className="mt-2 text-body text-muted-foreground">체크인 날짜를 선택해 주세요.</p>
        )}
        {start && end ? <Nights start={start} end={end} /> : null}
        {props.price ? <PriceLines price={props.price} /> : null}
        <div className="mt-6"><NextButton {...props} /></div>
      </div>
    </aside>
  )
}

function Nights({ start, end }: { start: string; end: string }) {
  return (
    <ul aria-label="묵는 밤의 달" className="mt-5 flex flex-wrap gap-3">
      {daysFrom(start, end).map((day) => (
        <li key={day} className="text-center text-caption text-muted-foreground tabular-nums">
          <Moon day={day} className="mb-1 size-8" />
          {Number(day.slice(8))}일
        </li>
      ))}
    </ul>
  )
}

export function PriceLines({ price }: { price: Quote }) {
  return (
    <dl className="mt-6 space-y-2 border-t border-border pt-5 text-body">
      {price.lines.map(({ label, amount }) => (
        <div key={label} className="flex justify-between"><dt className="text-soft-foreground">{label}</dt><dd className="tabular-nums">{won(amount)}</dd></div>
      ))}
      <div className="flex items-baseline justify-between pt-2"><dt className="font-semibold">총 숙박 요금</dt><dd className="text-title-lg font-semibold tabular-nums">{won(price.total)}</dd></div>
    </dl>
  )
}
