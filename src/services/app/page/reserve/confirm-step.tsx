'use client'

import { dayLabel, daysBetween } from '@/lib/booking'
import { clockLabel, refundColumn, type Question, type Room, type Stay } from '@/lib/stay'
import { pageTitle, RefundTable } from '@/services/app/_components'
import { sampleSite } from '@/lib/site-mode'
import type { Guest } from './guest-step'

export function ConfirmStep({ draft, guest, questions, stay }: { draft: { start: string; end: string; room: Room; people: number }; guest: Guest; questions: Question[]; stay: Stay }) {
  const { start, end, room, people } = draft
  const rows = [
    ['체크인', `${dayLabel(start)} ${clockLabel(stay.hours.checkIn)}부터`],
    ['체크아웃', `${dayLabel(end)} ${clockLabel(stay.hours.checkOut)}까지`],
    ['객실', `${room.name}, ${people}명, ${daysBetween(start, end)}박`],
    ['예약자', [guest.name, guest.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (guest.answers[id] ? [[label, guest.answers[id]]] : [])),
    ...(guest.memo.trim() ? [['요청 사항', guest.memo]] : []),
  ]
  return (
    <>
      <h1 className={pageTitle}>신청 내용 확인</h1>
      {sampleSite ? (
        <p className="mt-4 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">
          이 브라우저에만 저장합니다. 숙소에 신청서를 보내지 않으며 실제 예약이나 결제는 없습니다.
        </p>
      ) : (
        <p className="mt-4 text-body text-soft-foreground">숙소에서 전화나 문자로 예약 확정 여부를 안내합니다. 확정 후 안내받은 계좌로 숙박 요금을 입금해 주세요.</p>
      )}
      <dl className="mt-7 divide-y divide-border border-y border-border">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="text-body whitespace-pre-line">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-7 mb-3 text-title-md">취소와 환불</h2>
      <div className="text-soft-foreground"><RefundTable refund={stay.refund} only={refundColumn(stay.refund, start)} /></div>
    </>
  )
}
