import { moonAngle, moonLabel, moonName, type Day } from '@/lib/booking'
import { cn } from '@/lib/utils'

/** 그날 밤의 달. 날짜로 계산한 실제 모양이고, 보름에는 가는 고리를 두른다. */
export function Moon({ day, className }: { day: Day; className?: string }) {
  const angle = moonAngle(day)
  const waxing = angle < 180
  // 밝은 반원과, 밝고 어두운 곳을 가르는 타원 호로 달 모양을 그린다.
  const curve = Math.cos((angle * Math.PI) / 180) * 10
  const lit = `M0 -10 A10 10 0 0 1 0 10 A${Math.abs(curve).toFixed(2)} 10 0 0 ${curve > 0 ? 0 : 1} 0 -10Z`
  const full = moonName(day) === '보름'
  return (
    <svg viewBox="-14 -14 28 28" role="img" aria-label={moonLabel(day)} className={cn('shrink-0', className)}>
      {full ? <circle r="13.2" fill="none" stroke="var(--moon-night)" strokeWidth=".7" opacity=".6" /> : null}
      <circle r="10" fill="var(--moon-night)" />
      <path d={lit} fill="var(--moon-lit)" transform={waxing ? undefined : 'scale(-1 1)'} />
      <circle r="10" fill="none" stroke="var(--moon-night)" strokeWidth=".8" />
    </svg>
  )
}
