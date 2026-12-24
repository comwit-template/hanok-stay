'use client'

import type { RoomNights } from '@/lib/booking'
import { CalendarBones, pageTitle, StayCalendar } from '@/services/app/_components'
import type { Draft } from './use-draft'

export function DateStep({ draft, nights, today }: { draft: Draft; nights: RoomNights[] | null; today: string | null }) {
  const { start, end, go } = draft
  return (
    <>
      <h1 className={pageTitle}>{start && !end ? '언제 나가세요?' : '언제 묵으세요?'}</h1>
      <p className="mt-2 mb-6 text-body text-soft-foreground lg:mb-8">밤마다 가장 낮은 값이에요. 작은 달이 뜬 날은 보름이에요.</p>
      {nights && today ? (
        <StayCalendar stacked rooms={nights} today={today} value={{ start, end }} onChange={(pick) => go({ in: pick.start, out: pick.end })} />
      ) : (
        <CalendarBones />
      )}
    </>
  )
}
