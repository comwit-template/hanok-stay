'use client'

import Link from 'next/link'
import { won, type Room } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { container, Photo, sectionTitle } from '@/services/app/_components'

export function OtherRooms({ rooms }: { rooms: Room[] }) {
  if (!rooms.length) return null
  return (
    <section className={cn(container, 'pb-16 sm:pb-24')}>
      <h2 className={sectionTitle}>다른 채도 볼까요?</h2>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 ">
        {rooms.map((room) => (
          <li key={room.id}>
            <Link href={`/rooms/${room.slug}`} className="group block">
              <Photo image={room.photos[0]} alt={`${room.name} 안`} sizes="50vw" className="aspect-[4/3] w-full lg:aspect-[16/9]" />
              <span className="mt-3 block font-serif text-title-lg font-normal underline-offset-4 group-hover:underline">{room.name}</span>
              <span className="mt-0.5 block text-label text-muted-foreground">{won(room.fromPrice)}부터</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
