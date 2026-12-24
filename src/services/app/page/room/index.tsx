'use client'

import { useParams } from 'next/navigation'
import { useState } from 'react'
import { Missing, type StayPick } from '@/services/app/_components'
import { container } from '@/services/app/_components'
import { useStay } from '@/services/app/state/stay'
import { cn } from '@/lib/utils'
import { Gallery } from './gallery'
import { OtherRooms } from './other-rooms'
import { ReserveBar } from './reserve-bar'
import { RoomDates } from './room-dates'
import { RoomFacts } from './room-facts'

export default function RoomDetail() {
  const { slug } = useParams<{ slug?: string }>()
  const stay = useStay((state) => ({ view: state.view.suspend() }))
  const [pick, setPick] = useState<StayPick>({ start: null, end: null })
  if (!stay.view.data || !slug) return null
  const { rooms, stay: info } = stay.view.data
  const room = rooms.find((item) => item.slug === slug)
  if (!room) return <Missing title="찾는 객실이 없어요" href="/rooms" label="객실 보기" />
  return (
    <>
      <Gallery room={room} />
      <div className={cn(container, 'grid gap-12 pt-8 pb-16 sm:pt-12 lg:grid-cols-[1fr_21rem] lg:gap-16 lg:pb-24')}>
        <div className="min-w-0">
          <RoomFacts room={room} stay={info} />
          <RoomDates room={room} pick={pick} onPick={setPick} />
        </div>
        <ReserveBar room={room} pick={pick} />
      </div>
      <OtherRooms rooms={rooms.filter((item) => item.id !== room.id)} />
    </>
  )
}
