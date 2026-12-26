'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { won, type Room } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { container, pageTitle, Photo, textLink } from '@/services/app/_components'
import { useStay } from '@/services/app/state/stay'

export default function Rooms() {
  const stay = useStay((state) => ({ view: state.view.suspend() }))
  if (!stay.view.data) return null
  return (
    <div className={cn(container, 'pt-8 pb-20 sm:pt-14 sm:pb-28')}>
      <h1 className={pageTitle}>객실</h1>
      <ul className="mt-8 space-y-16 sm:mt-12 sm:space-y-24">
        {stay.view.data.rooms.map((room, index) => (
          <RoomRow key={room.id} room={room} flipped={index % 2 === 1} />
        ))}
      </ul>
    </div>
  )
}

function RoomRow({ room, flipped }: { room: Room; flipped: boolean }) {
  const people = room.basePeople === room.maxPeople ? `기준·최대 ${room.maxPeople}명` : `기준 ${room.basePeople}명, 최대 ${room.maxPeople}명`
  const facts = [
    ['인원', people],
    ['크기', room.size],
    ['침구', room.beds.map((bed) => bed.name).join(', ')],
    ['숙박', `${room.minNights}~${room.maxNights}박`],
  ]
  return (
    <li className={cn('grid gap-6 lg:items-end lg:gap-14', flipped ? 'lg:grid-cols-[1fr_1.65fr]' : 'lg:grid-cols-[1.65fr_1fr]')}>
      <Link href={`/rooms/${room.slug}`} className={cn('grid grid-cols-[2.6fr_1fr] gap-1.5', flipped && 'lg:order-2')} aria-label={`${room.name} 자세히 보기`}>
        <Photo image={room.photos[0]} alt={`${room.name} 안`} sizes="(min-width: 1024px) 46vw, 72vw" className="aspect-[4/3] size-full" />
        <Photo image={room.photos[1] ?? room.photos[0]} alt={`${room.name} 다른 모습`} sizes="(min-width: 1024px) 18vw, 28vw" className="h-full w-full" />
      </Link>
      <div>
        <h2 className="font-serif text-[2rem] leading-tight font-light sm:text-[2.5rem]">{room.name}</h2>
        <p className="mt-2 text-body text-soft-foreground">{room.tagline}</p>
        <dl className="mt-6 divide-y divide-border border-y border-border text-label">
          {facts.map(([name, value]) => (
            <div key={name} className="flex gap-5 py-3">
              <dt className="w-12 shrink-0 text-muted-foreground">{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex items-center justify-between gap-4">
          <p>1박 <span className="text-title-lg font-semibold tabular-nums">{won(room.fromPrice)}</span><span className="text-label text-muted-foreground">부터</span></p>
          <span className="flex items-center gap-5">
            <Link href={`/rooms/${room.slug}`} className={cn(textLink, 'hidden sm:inline-flex')}>자세히</Link>
            <Button asChild className="h-12 px-6">
              <Link href={`/rooms/${room.slug}#dates`}>날짜 선택</Link>
            </Button>
          </span>
        </div>
      </div>
    </li>
  )
}
