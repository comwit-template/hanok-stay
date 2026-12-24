'use client'

import { Button } from '@/lib/components/ui/button'
import type { Stay } from '@/lib/stay'
import { cn } from '@/lib/utils'

type Spot = { x: number; y: number }

/** 약도에서 고른 곳을 눌러 자리를 정한다. 0 은 숙소, 1 부터는 둘레의 차례다. */
export function MapPicker({ stay, target, onTarget, onMove }: { stay: Stay; target: number; onTarget(target: number): void; onMove(spot: Spot): void }) {
  const spots: (Spot & { name: string })[] = [{ ...stay.location, name: stay.name }, ...stay.around.places]
  return (
    <div className="space-y-3">
      <p className="text-label text-soft-foreground">옮길 곳을 고르고 약도에서 자리를 눌러 주세요.</p>
      <div className="flex flex-wrap gap-1.5">
        {spots.map((spot, index) => (
          <Button key={index} type="button" variant={index === target ? 'default' : 'outline'} aria-pressed={index === target} className={cn('h-10', index !== target && 'bg-card')} onClick={() => onTarget(index)}>
            {index ? `${index}. ` : ''}{spot.name || '이름 없음'}
          </Button>
        ))}
      </div>
      <div
        role="presentation"
        className="relative cursor-crosshair"
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect()
          const at = (value: number, size: number) => Math.round((value / size) * 1000) / 10
          onMove({ x: at(event.clientX - box.left, box.width), y: at(event.clientY - box.top, box.height) })
        }}
      >
        <img src={stay.location.map.url} alt="약도" className="w-full border border-border" />
        {spots.map((spot, index) => (
          <span key={index} style={{ left: `${spot.x}%`, top: `${spot.y}%` }} className={cn('pointer-events-none absolute grid h-7 min-w-7 -translate-1/2 place-items-center rounded-full px-1.5 text-caption font-semibold', index === target ? 'bg-primary text-primary-foreground' : 'bg-foreground text-background')}>
            {index || '집'}
          </span>
        ))}
      </div>
    </div>
  )
}
