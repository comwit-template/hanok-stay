'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import type { Room } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { Lightbox, Photo } from '@/services/app/_components'

/** 휴대폰은 옆으로 넘기고, 넓은 화면은 세 장을 펼친 뒤 눌러서 크게 본다. */
export function Gallery({ room }: { room: Room }) {
  const [viewing, setViewing] = useState<number | null>(null)
  const [shown, setShown] = useState(0)
  const { photos, name } = room
  return (
    <div className="lg:mx-auto lg:max-w-[1280px] lg:px-8 lg:pt-2">
      <div className="relative">
        <ul
          onScroll={(event) => setShown(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto lg:grid lg:h-[36rem] lg:grid-cols-[2.05fr_1fr] lg:grid-rows-2 lg:gap-1.5 lg:overflow-visible"
        >
          {photos.map((photo, index) => (
            <li key={photo.url} className={cn('w-full shrink-0 snap-start lg:min-h-0', index === 0 && 'lg:row-span-2', index > 2 && 'lg:hidden')}>
              <Button type="button" variant="plain" size="none" className="block size-full active:scale-100" onClick={() => setViewing(index)} aria-label={`${name} 사진 ${index + 1} 크게 보기`}>
                <Photo image={photo} alt={`${name} 사진 ${index + 1}`} eager={index === 0} sizes={index === 0 ? '(min-width: 1024px) 66vw, 100vw' : '(min-width: 1024px) 33vw, 100vw'} className="aspect-[5/4] size-full lg:aspect-auto" />
              </Button>
            </li>
          ))}
        </ul>
        <span className="pointer-events-none absolute right-4 bottom-4 bg-stone/80 px-2.5 py-1 text-caption text-stone-ink tabular-nums lg:hidden">{shown + 1} / {photos.length}</span>
        {photos.length > 3 ? (
          <Button type="button" variant="secondary" className="absolute right-4 bottom-4 hidden h-11 bg-card px-5 lg:inline-flex" onClick={() => setViewing(3)}>
            사진 {photos.length}장 모두 보기
          </Button>
        ) : null}
      </div>
      <Lightbox title={name} photos={photos} index={viewing} onChange={setViewing} />
    </div>
  )
}
