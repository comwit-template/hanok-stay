'use client'

import { useMemo } from 'react'
import type { Room } from '@/lib/stay'
import { CalendarBones, sectionTitle, StayCalendar, useNights, type StayPick } from '@/services/app/_components'

export function RoomDates({ room, pick, onPick }: { room: Room; pick: StayPick; onPick(pick: StayPick): void }) {
  const rooms = useMemo(() => [room], [room])
  const { today, nights, failed } = useNights(rooms)
  return (
    <section id="dates" className="scroll-mt-20 border-t border-border pt-8 sm:pt-10">
      <h2 className={sectionTitle}>묵을 날짜</h2>
      <p aria-live="polite" className="mt-2 mb-6 text-body text-soft-foreground">
        {pick.start && !pick.end ? '나가는 날을 골라 주세요.' : pick.end ? '다시 누르면 처음부터 골라요.' : room.minNights > 1 ? `들어오는 날을 골라 주세요. ${room.minNights}박부터 묵을 수 있어요.` : '들어오는 날을 골라 주세요.'}
      </p>
      {failed ? <p role="alert" className="text-body text-destructive">{failed}</p> : null}
      {today && nights ? <StayCalendar rooms={nights} today={today} value={pick} onChange={onPick} /> : failed ? null : <CalendarBones />}
    </section>
  )
}
