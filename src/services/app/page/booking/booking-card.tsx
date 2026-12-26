'use client'

import Link from 'next/link'
import { dayLabel, daysFrom, kstToday } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { sampleSite } from '@/lib/site-mode'
import { clockLabel, refundOn, won, type Booking, type Room, type Stay } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { container, Moon, pageTitle, Photo } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

const HEADS: Record<Booking['status'], { title: string; text: string }> = {
  requested: { title: '예약 확정 대기 중', text: '예약 신청을 접수했습니다. 숙소에서 전화나 문자로 확정 여부를 안내합니다. 확정 후 입금해 주세요.' },
  confirmed: { title: '예약 확정', text: '숙박 요금은 아래 계좌로 입금해 주세요.' },
  cancelled: { title: '예약 취소', text: '취소한 예약입니다. 다른 날짜로 다시 신청할 수 있습니다.' },
  done: { title: '이용 완료', text: '이용하신 객실과 숙박 요금을 확인할 수 있습니다.' },
}

export function BookingCard({ booking: item, stay, room }: { booking: Booking; stay: Stay; room?: Room }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const refund = refundOn(stay.refund, item, kstToday())
  const rows = [
    ['예약번호', item.code],
    ['체크인', `${dayLabel(item.start)} ${clockLabel(stay.hours.checkIn)}부터`],
    ['체크아웃', `${dayLabel(item.end)} ${clockLabel(stay.hours.checkOut)}까지`],
    ['객실', `${item.roomName}, ${item.people}명`],
    ...item.lines.map(({ label, amount }) => [label, won(amount)]),
    ['총 숙박 요금', won(item.total)],
    ['예약자', `${item.name} · ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.memo ? [['요청 사항', item.memo]] : []),
  ]
  return (
    <div className={cn(container, 'grid gap-10 pt-8 pb-20 sm:pt-14 sm:pb-28 lg:grid-cols-[1fr_26rem] lg:gap-20')}>
      <div>
        <h1 className={pageTitle}>{sampleSite ? '브라우저 저장 내역' : head.title}</h1>
        {sampleSite ? (
          <p className="mt-4 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">
            이 브라우저에만 저장했습니다. 숙소에 전송하지 않았으며 실제 예약이나 결제는 없습니다.
            <span className="mt-1 block font-semibold">체험 상태 · {head.title}</span>
          </p>
        ) : (
          <p className="mt-2 text-body text-soft-foreground">{head.text}</p>
        )}
        <dl className="mt-7 divide-y divide-border border-y border-border">
          {rows.map(([name, value]) => (
            <div key={name} className="grid gap-0.5 py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-label text-muted-foreground">{name}</dt>
              <dd className={cn('text-body whitespace-pre-line', name === '예약번호' && 'font-semibold tracking-wider')}>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-7 flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="h-12 bg-card px-5" onClick={() => booking.actions.show(null)}>다른 예약 찾기</Button>
          {item.status === 'requested' ? (
            <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>신청 취소</Button>
          ) : null}
          {live ? null : <Button asChild className="h-12 px-5"><Link href="/reserve">다시 예약하기</Link></Button>}
        </div>
      </div>
      <aside className="self-start bg-card">
        {room ? <Photo image={room.photos[1] ?? room.photos[0]} alt={`${room.name}`} sizes="(min-width: 1024px) 416px, 100vw" className="aspect-[3/2] w-full" /> : null}
        <div className="p-6 sm:p-7">
          <h2 className="font-serif text-title-lg font-normal">묵는 밤의 달</h2>
          <ul className="mt-4 flex flex-wrap gap-4">
            {daysFrom(item.start, item.end).map((day) => (
              <li key={day} className="text-center text-caption text-muted-foreground tabular-nums"><Moon day={day} className="mb-1 size-10" />{Number(day.slice(8))}일</li>
            ))}
          </ul>
          {!sampleSite && item.status === 'confirmed' ? (
            <>
              <h2 className="mt-7 border-t border-border pt-6 text-title-md">입금 계좌</h2>
              <p className="mt-2 text-body tabular-nums">{stay.bank.bank} {stay.bank.account}</p>
              <p className="text-label text-muted-foreground">{stay.bank.holder}</p>
            </>
          ) : null}
          {item.status === 'confirmed' ? (
            <>
              <h2 className="mt-7 border-t border-border pt-6 text-title-md">오늘 취소 시 환불액</h2>
              <p className="mt-2 text-body tabular-nums">{won(refund.back)}</p>
              {refund.percent ? <p className="text-label text-muted-foreground">취소 수수료 {won(refund.fee)}({refund.percent}%) 차감</p> : null}
            </>
          ) : null}
        </div>
      </aside>
    </div>
  )
}
