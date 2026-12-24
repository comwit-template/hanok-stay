'use client'

import Link from 'next/link'
import type { Stay } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { container, sectionTitle, textLink, VillageMap } from '@/services/app/_components'

export function VillageSection({ stay }: { stay: Stay }) {
  const { around, location } = stay
  return (
    <section className={cn(container, 'grid gap-8 py-16 sm:py-24 lg:grid-cols-[1.7fr_1fr] lg:items-center lg:gap-16')}>
      <VillageMap image={location.map} house={location} name={stay.name} sizes="(min-width: 1024px) 60vw, 100vw" />
      <div>
        <h2 className={sectionTitle}>{around.title}</h2>
        <ul className="mt-5 divide-y divide-border border-y border-border">
          {around.places.map((place) => (
            <li key={place.name} className="flex items-center justify-between py-3 text-body">
              <span>{place.name}</span>
              <span className="text-label text-muted-foreground">{place.distance}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex gap-6">
          <Link href="/around" className={textLink}>둘레 보기</Link>
          <Link href="/location" className={textLink}>오시는 길</Link>
        </p>
      </div>
    </section>
  )
}
