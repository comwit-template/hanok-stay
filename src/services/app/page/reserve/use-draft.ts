'use client'

import { useSearchParams } from 'next/navigation'
import { canStart, canStay, isDay, peopleProblem } from '@/lib/booking'
import type { Room } from '@/lib/stay'
import type { RoomCalendar } from '@/services/app/_components'

export const STEPS = ['date', 'room', 'people', 'guest', 'confirm'] as const
export type Step = (typeof STEPS)[number]
export const STEP_NAMES: Record<Step, string> = { date: '날짜', room: '객실', people: '인원', guest: '예약자', confirm: '확인' }

type Change = { in?: string | null; out?: string | null; room?: string | null; people?: number | null; step?: Step }

/**
 * 고르는 중인 예약을 주소에 둔다. 뒤로 가기가 앞 단계로 가고, 새로 고쳐도 고른 것이 남는다.
 * 이름과 전화번호 같은 개인정보는 주소에 넣지 않는다.
 */
export function useDraft(rooms: Room[], nights: RoomCalendar[] | null, today: string | null) {
  const params = useSearchParams()
  const of = (room: Room) => nights?.filter(({ id }) => id === room.id) ?? []

  // 주소는 누구나 고칠 수 있으므로 지금도 되는 것만 남긴다.
  const from = params.get('in')
  const to = params.get('out')
  const start = today && nights && from && isDay(from) && canStart(nights, from, today) ? from : null
  const end = start && to && isDay(to) && canStay(nights!, { start, end: to }, today!) ? to : null
  const free = start && end ? rooms.filter((room) => canStay(of(room), { start, end }, today!)) : []
  const room = free.find(({ slug }) => slug === params.get('room')) ?? null
  const asked = Number(params.get('people') ?? 0)
  const people = room ? (peopleProblem(room, asked) ? Math.min(2, room.maxPeople) : asked) : null

  const wanted = Math.max(0, STEPS.indexOf((params.get('step') ?? 'date') as Step))
  const reachable = !end ? 0 : !room ? 1 : STEPS.length - 1
  const step = STEPS[Math.min(wanted, reachable)]

  function go(change: Change, how: 'push' | 'replace' = 'replace') {
    const next = new URLSearchParams(window.location.search)
    for (const [key, value] of Object.entries(change)) {
      if (value === null || value === undefined) next.delete(key)
      else next.set(key, String(value))
    }
    window.history[how === 'push' ? 'pushState' : 'replaceState'](null, '', `?${next}`)
    if (how === 'push') window.scrollTo({ top: 0 })
  }
  return { start, end, free, room, people, step, reachable, go }
}
export type Draft = ReturnType<typeof useDraft>
