'use client'

import { sampleSite } from '@/lib/site-mode'
import { daysBetween, shortDay, type Quote } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { won } from '@/lib/stay'
import type { Draft, Step } from './use-draft'

export type BarProps = { step: Step; ready: boolean; busy: boolean; draft: Draft; price: Quote | null; onNext(): void }

const NEXT: Record<Step, string> = { date: '빈 객실 보기', room: '인원 선택', people: '예약자 입력', guest: '신청 내용 확인', confirm: sampleSite ? '이 브라우저에 저장' : '예약 신청' }

export function NextButton({ step, ready, busy, onNext }: BarProps) {
  return (
    <Button type="button" className="h-13 w-full px-2 text-label sm:text-body" disabled={!ready || busy} onClick={onNext}>
      {busy ? '처리 중…' : NEXT[step]}
    </Button>
  )
}

/** 휴대폰에서 엄지가 닿는 아래에 고른 것과 다음 단추를 늘 둔다. */
export function NextBar(props: BarProps) {
  const { start, end, room, people } = props.draft
  const dates = start ? `${shortDay(start)} – ${end ? `${shortDay(end)}, ${daysBetween(start, end)}박` : ''}` : '숙박 일정'
  const hint = !start ? '체크인을 선택해 주세요'
    : !end ? '체크아웃을 선택해 주세요'
    : props.step === 'date' ? '예약 가능 객실 확인' : '객실을 선택해 주세요'
  return (
    <div className="fixed inset-x-0 bottom-0 z-appbar flex items-center gap-4 border-t border-border bg-card px-5 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <p className="min-w-0 flex-1 leading-snug">
        <span className="block text-label font-semibold whitespace-nowrap tabular-nums">{props.price ? won(props.price.total) : dates}</span>
        <span className="block break-keep text-caption text-muted-foreground tabular-nums">
          {props.price && room ? `${dates}, ${room.name} ${people}명` : hint}
        </span>
      </p>
      <div className="w-36 shrink-0"><NextButton {...props} /></div>
    </div>
  )
}
