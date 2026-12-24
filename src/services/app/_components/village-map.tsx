import type { ImageAsset } from '@/lib/image'
import { cn } from '@/lib/utils'
import { Photo } from './photo'

type Spot = { x: number; y: number }

/** 약도 위에 숙소와 번호를 얹는다. 자리는 관리자에서 약도를 눌러 정한다. */
export function VillageMap({ image, house, name, places = [], sizes, className }: { image: ImageAsset; house: Spot; name: string; places?: Spot[]; sizes: string; className?: string }) {
  const at = ({ x, y }: Spot) => ({ left: `${x}%`, top: `${y}%` })
  return (
    <div className={cn('relative', className)}>
      <Photo image={image} alt={`${name} 둘레 약도`} sizes={sizes} className="h-auto w-full bg-card" />
      <span style={at(house)} className="absolute -translate-x-1/2 -translate-y-[calc(100%+1.4rem)] bg-primary px-2.5 py-1 text-caption font-semibold whitespace-nowrap text-primary-foreground sm:-translate-y-[calc(100%+3rem)] sm:text-label">
        {name}
      </span>
      {places.map((place, index) => (
        <span key={index} aria-hidden="true" style={at(place)} className="absolute grid size-6 -translate-1/2 place-items-center rounded-full bg-foreground text-[0.75rem] font-semibold text-background tabular-nums sm:size-7">
          {index + 1}
        </span>
      ))}
    </div>
  )
}
