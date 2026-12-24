'use client'

import { cn } from '@/lib/utils'
import { container, pageTitle, Photo, VillageMap } from '@/services/app/_components'
import { useStay } from '@/services/app/state/stay'

export default function Around() {
  const stay = useStay((state) => ({ view: state.view.suspend() }))
  if (!stay.view.data) return null
  const { around, location, name } = stay.view.data.stay
  return (
    <div className={cn(container, 'pt-8 pb-20 sm:pt-14 sm:pb-28')}>
      <h1 className={pageTitle}>{around.title}</h1>
      <VillageMap image={location.map} house={location} name={name} places={around.places} sizes="(min-width: 1280px) 1216px, 100vw" className="mt-8 -mx-5 sm:mx-0 sm:mt-10" />
      <ol className="mt-10 grid gap-x-6 gap-y-12 sm:mt-16 sm:grid-cols-2 lg:gap-x-10 lg:gap-y-16">
        {around.places.map((place, index) => (
          <li key={place.name} className="sm:nth-[4n+2]:mt-16 sm:nth-[4n+4]:mt-16">
            <Photo image={place.image} alt={place.name} sizes="(min-width: 640px) 50vw, 100vw" className="aspect-[3/2] w-full" />
            <div className="mt-4 flex items-baseline gap-3">
              <span className="grid size-6 shrink-0 place-items-center self-center rounded-full bg-foreground text-[0.75rem] font-semibold text-background tabular-nums">{index + 1}</span>
              <h2 className="font-serif text-[1.375rem] font-normal">{place.name}</h2>
              <span className="ml-auto shrink-0 text-label text-muted-foreground">{place.distance}</span>
            </div>
            <p className="mt-2 text-body text-pretty text-soft-foreground">{place.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
