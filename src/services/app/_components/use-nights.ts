'use client'

import { useMemo } from 'react'
import type { RoomNights } from '@/lib/booking'
import type { Room } from '@/lib/stay'
import { useBooking } from '@/services/app/state/booking'

/** 방 하나의 규칙과 밤 */
export type RoomCalendar = RoomNights & { id: string }

/** 달력을 방의 규칙과 묶는다. 오늘 날짜가 필요해 브라우저에서 읽으므로 처음에는 null 이다. */
export function useNights(rooms: Room[]) {
  const booking = useBooking((state) => ({ calendar: state.calendar.load() }))
  const { data, isError, error } = booking.calendar
  const nights = useMemo<RoomCalendar[] | null>(
    () => (data ? rooms.flatMap((room) => (data.rooms[room.id] ? [{ id: room.id, rule: room, nights: data.rooms[room.id] }] : [])) : null),
    [data, rooms],
  )
  return { today: data?.today ?? null, nights, failed: isError ? (error ?? '달력을 불러오지 못했어요.') : null }
}
