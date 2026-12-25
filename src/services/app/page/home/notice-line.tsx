'use client'

import { kstToday } from '@/lib/booking'
import type { Stay } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'

/** 밤 줄 아래 공지 한 줄. 관리자에서 끄거나 기간이 지나면 사라진다. */
export function NoticeLine({ notice }: { notice: Stay['notice'] }) {
  const today = kstToday()
  if (!notice.on || !notice.text || (notice.from && today < notice.from) || (notice.until && today > notice.until)) return null
  return (
    <p className="border-b border-border">
      <span className={cn(container, 'flex min-h-11 items-center gap-3 py-2 text-label lg:justify-center')}>
        <span className="shrink-0 text-muted-foreground">공지</span>
        <span>{notice.text}</span>
      </span>
    </p>
  )
}
