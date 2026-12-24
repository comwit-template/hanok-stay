'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import type { Stay } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { container, Photo, sectionTitle } from '@/services/app/_components'

/** 같은 자리에서 찍은 마당. 날씨를 누르면 사진만 스르르 바뀐다. */
export function YardSection({ yard }: { yard: Stay['yard'] }) {
  const [shown, setShown] = useState(0)
  // 누르기 전에는 다른 날의 사진을 받지 않는다. 한 번 본 사진은 남겨 두고 겹쳐서 바꾼다.
  const [seen, setSeen] = useState([0])
  if (!yard.scenes.length) return null
  return (
    <section className="pt-16 sm:pt-24">
      <div className={cn(container, 'flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between')}>
        <h2 className={sectionTitle}>{yard.title}</h2>
        <div role="group" aria-label="마당의 날씨" className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto px-5 lg:mx-0 lg:px-0">
          {yard.scenes.map((scene, index) => (
            <Button
              key={scene.name}
              type="button"
              variant="plain"
              size="none"
              aria-pressed={index === shown}
              onClick={() => {
                setSeen((now) => (now.includes(index) ? now : [...now, index]))
                setShown(index)
              }}
              className={cn('h-11 border-b-2 px-3 text-label sm:px-4', index === shown ? 'border-primary font-semibold' : 'border-transparent text-muted-foreground hover:text-foreground')}
            >
              {scene.name}
            </Button>
          ))}
        </div>
      </div>
      <div className="relative mt-6 aspect-[4/3] w-full overflow-hidden bg-secondary sm:aspect-[16/8] lg:aspect-auto lg:h-[min(78svh,46rem)]">
        {yard.scenes.map((scene, index) =>
          seen.includes(index) ? (
            <Photo
              key={scene.name}
              image={scene.image}
              alt={index === shown ? `${scene.name}의 마당` : ''}
              sizes="100vw"
              className={cn('absolute inset-0 size-full object-[50%_60%] transition-opacity duration-[900ms] motion-reduce:transition-none', index === shown ? 'opacity-100' : 'opacity-0')}
            />
          ) : null,
        )}
      </div>
    </section>
  )
}
