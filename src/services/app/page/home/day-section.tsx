'use client'

import type { Stay } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { container, Photo, sectionTitle } from '@/services/app/_components'

/** 들어와서 나갈 때까지. 실제로 지나는 순서대로 놓는다. */
export function DaySection({ day }: { day: Stay['day'] }) {
  if (!day.scenes.length) return null
  return (
    <section className={cn(container, 'pt-16 sm:pt-24')}>
      <h2 className={sectionTitle}>{day.title}</h2>
      <ol className="mt-7 grid grid-cols-2 gap-x-3 gap-y-8 sm:mt-10 lg:flex lg:items-start lg:gap-5">
        {day.scenes.map(({ time, text, image }, index) => {
          const wide = image.width > image.height
          // 휴대폰에서 짝이 없는 세로 사진은 한 줄을 넓게 쓴다.
          const next = day.scenes[index + 1]
          const alone = !wide && index % 2 === 0 && (!next || next.image.width > next.image.height)
          return (
            <li key={`${time}${index}`} className={cn(wide ? 'col-span-2 lg:grow-[2.25]' : 'lg:grow', alone && 'col-span-2', 'lg:w-0 lg:basis-0', !wide && index % 2 === 1 && 'mt-10 lg:mt-14')}>
              <Photo image={image} alt="" sizes={wide ? '(min-width: 1024px) 45vw, 100vw' : '(min-width: 1024px) 22vw, 50vw'} className={cn('w-full', wide ? 'aspect-[3/2]' : 'aspect-[2/3]', alone && 'max-lg:aspect-[3/2] max-lg:object-[50%_72%]')} />
              <p className="mt-3 text-caption text-muted-foreground">{time}</p>
              <p className="mt-0.5 font-serif text-body sm:text-title-md sm:font-normal">{text}</p>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
