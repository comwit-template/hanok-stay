'use client'

import { useStay } from '@/services/app/state/stay'
import { DaySection } from './day-section'
import { Hero } from './hero'
import { NightStrip } from './night-strip'
import { NoticeLine } from './notice-line'
import { RoomDoors } from './room-doors'
import { VillageSection } from './village-section'
import { YardSection } from './yard-section'

export default function Home() {
  const stay = useStay((state) => ({ view: state.view.suspend() }))
  if (!stay.view.data) return null
  const { stay: info, rooms } = stay.view.data
  return (
    <>
      <Hero stay={info} rooms={rooms} />
      <NightStrip rooms={rooms} />
      <RoomDoors rooms={rooms} />
      <NoticeLine notice={info.notice} />
      <YardSection yard={info.yard} />
      <DaySection day={info.day} />
      <VillageSection stay={info} />
    </>
  )
}
