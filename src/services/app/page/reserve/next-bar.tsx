'use client'

import { daysBetween, shortDay, type Quote } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { won } from '@/lib/stay'
import type { Draft, Step } from './use-draft'

export type BarProps = { step: Step; ready: boolean; busy: boolean; draft: Draft; price: Quote | null; onNext(): void }

const NEXT: Record<Step, string> = { date: '빈 방 보기', room: '인원 고르기', people: '예약자 적기', guest: '확인하기', confirm: '예약 신청' }

export function NextButton({ step, ready, busy, onNext }: BarProps) {
  return (
    <Button type="button" className="h-13 w-full text-body" disabled={!ready || busy} onClick={onNext}>
      {busy ? '보내는 중…' : NEXT[step]}
    </Button>
  )
}

/** 휴대폰에서 엄지가 닿는 아래에 고른 것과 다음 단추를 늘 둔다. */
export function NextBar(props: BarProps) {
  const { start, end, room, people } = props.draft
  const dates = start ? `${shortDay(start)} – ${end ? `${shortDay(end)}, ${daysBetween(start, end)}박` : ''}` : '들어오는 날부터'
  return (
    <div className="fixed inset-x-0 bottom-0 z-appbar flex items-center gap-4 border-t border-border bg-card px-5 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <p className="min-w-0 flex-1 leading-snug">
        <span className="block text-label font-semibold whitespace-nowrap tabular-nums">{props.price ? won(props.price.total) : dates}</span>
        <span className="block truncate text-caption text-muted-foreground tabular-nums">
          {props.price && room ? `${dates}, ${room.name} ${people}명` : start && !end ? '나가는 날을 골라 주세요' : start ? '묵을 채를 골라 주세요' : '눌러 주세요'}
        </span>
      </p>
      <div className="w-36 shrink-0"><NextButton {...props} /></div>
    </div>
  )
}
