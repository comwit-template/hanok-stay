'use client'

import { BOOKING_STATUS, type BookingStatus } from '@/lib/stay'
import { cn } from '@/lib/utils'

/** 할 일이 남은 신청만 마루색으로 두드러지게 한다. */
export const STATUS_STYLE: Record<BookingStatus, string> = {
  requested: 'bg-primary text-primary-foreground',
  confirmed: 'bg-foreground text-background',
  done: 'bg-accent text-accent-foreground',
  cancelled: 'bg-secondary text-muted-foreground line-through',
}

export function StatusChip({ status }: { status: BookingStatus }) {
  return <span className={cn('inline-flex h-7 shrink-0 justify-self-start items-center rounded-control px-2.5 text-caption font-semibold whitespace-nowrap', STATUS_STYLE[status], 'no-underline')}>{BOOKING_STATUS[status]}</span>
}
