'use client'

import Link from 'next/link'
import { useState } from 'react'
import { focusRing } from '@/lib/interaction'
import { won, type Room } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { container, Photo, sectionTitle, textLink } from '@/services/app/_components'

/** 미닫이처럼 나란한 문. 넓은 화면에서는 가리킨 채가 넓게 열리고, 휴대폰에서는 옆으로 넘긴다. */
export function RoomDoors({ rooms }: { rooms: Room[] }) {
  const [open, setOpen] = useState(0)
  return (
    <section className="py-8 sm:py-14">
      <div className={cn(container, 'flex items-end justify-between')}>
        <h2 className={sectionTitle}>한 마당, 서로 다른 채</h2>
        <Link href="/rooms" className={cn(textLink, 'shrink-0')}>객실 비교</Link>
      </div>
      <ul className="no-scrollbar mx-auto mt-7 flex max-w-[1280px] snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 sm:mt-10 sm:scroll-px-8 sm:px-8 lg:gap-1.5 lg:overflow-visible">
        {rooms.map((room, index) => (
          <li
            key={room.id}
            onMouseEnter={() => setOpen(index)}
            onFocus={() => setOpen(index)}
            className={cn(
              'relative w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-0 lg:min-w-0 lg:shrink lg:basis-0 lg:transition-[flex-grow] lg:duration-slower lg:ease-out motion-reduce:transition-none',
              index === open ? 'lg:grow-[2.3]' : 'lg:grow',
            )}
          >
            <Link href={`/rooms/${room.slug}`} className={cn('group relative block aspect-[4/5] overflow-hidden lg:aspect-auto lg:h-[34rem]', focusRing)}>
              <Photo image={room.photos[0]} alt={`${room.name} 안`} sizes="(min-width: 1024px) 60vw, 80vw" className="absolute inset-0 size-full" />
              <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,rgb(20_26_31/.78),transparent)] px-5 pt-24 pb-5 text-white sm:px-7 sm:pb-6 lg:px-4 xl:px-6">
                <span className="block font-serif text-[1.75rem] leading-tight font-light">{room.name}</span>
                <span className="mt-1.5 block text-label break-keep">
                  기준 {room.basePeople}명 · 최대 {room.maxPeople}명 · 최소 {room.minNights}박
                </span>
                <span className="mt-1 block text-body font-semibold">
                  1박 {won(room.fromPrice)}부터
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
