'use client'

import { Button } from '@/lib/components/ui/button'
import { DatePicker } from '@/lib/components/ui/date-picker'

/** 날짜 하나. clear 가 있으면 비울 수 있다. */
export function DateField({ label, value, onChange, clear }: { label: string; value: string; onChange(value: string): void; clear?: string }) {
  return (
    <div className="space-y-2">
      <p className="text-label font-semibold">{label}</p>
      <div className="flex gap-2">
        <DatePicker value={value} onChange={onChange} placeholder={clear ?? '날짜 고르기'} className="h-11 min-w-0 flex-1 bg-card" />
        {clear && value ? <Button type="button" variant="ghost" className="h-11 px-3" onClick={() => onChange('')} aria-label={`${label} 비우기`}>비우기</Button> : null}
      </div>
    </div>
  )
}
