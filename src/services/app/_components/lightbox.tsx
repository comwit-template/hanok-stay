'use client'

import { ChevronLeftIcon, ChevronRightIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/lib/components/ui/dialog'
import type { ImageAsset } from '@/lib/image'

export function Lightbox({ title, photos, index, onChange }: { title: string; photos: ImageAsset[]; index: number | null; onChange(index: number | null): void }) {
  const photo = index === null ? undefined : photos[index]
  const move = (step: number) => index !== null && onChange((index + step + photos.length) % photos.length)
  return (
    <Dialog open={photo !== undefined} onOpenChange={(open) => !open && onChange(null)}>
      <DialogContent
        className="w-[min(96vw,76rem)] max-w-none gap-4 bg-card p-3 pt-14 sm:max-w-none sm:p-5 sm:pt-16"
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') move(-1)
          if (event.key === 'ArrowRight') move(1)
        }}
      >
        <DialogTitle className="absolute top-4 left-5 font-serif text-title-lg font-normal">{title}</DialogTitle>
        <DialogDescription className="sr-only">화살표로 앞뒤 사진을 볼 수 있어요.</DialogDescription>
        {photo && index !== null ? (
          <>
            <img src={photo.url} width={photo.width} height={photo.height} alt={`${title} 사진 ${index + 1}`} className="mx-auto max-h-[72svh] w-auto max-w-full object-contain" />
            <div className="flex items-center justify-center gap-4">
              <Button type="button" variant="ghost" className="size-12 p-0" onClick={() => move(-1)} aria-label="앞 사진">
                <ChevronLeftIcon className="size-6" />
              </Button>
              <span className="min-w-16 text-center text-label tabular-nums">{index + 1} / {photos.length}</span>
              <Button type="button" variant="ghost" className="size-12 p-0" onClick={() => move(1)} aria-label="다음 사진">
                <ChevronRightIcon className="size-6" />
              </Button>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
