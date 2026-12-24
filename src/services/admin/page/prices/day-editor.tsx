'use client'

import { useState } from 'react'
import { shortDay, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { adminCard, NumberInput, TextInput } from '@/services/admin/_components'
import { useAdminCalendar, type AdminCalendar } from '@/services/admin/state/calendar'

export function DayEditor({ room, days, onDone }: { room: AdminCalendar['rooms'][number]; days: Day[]; onDone(): void }) {
  const calendar = useAdminCalendar((state) => ({ busy: state.busy, actions: state.actions }))
  const nights = room.nights.filter(({ day }) => days.includes(day))
  const same = new Set(nights.map(({ price }) => price)).size === 1
  const [price, setPrice] = useState(same ? nights[0].price : 0)
  const [reason, setReason] = useState('')
  const free = nights.filter(({ booking, blocked }) => !booking && blocked === null).map(({ day }) => day)
  const blocked = nights.filter((night) => night.blocked !== null).map(({ day }) => day)
  const finish = async (work: Promise<boolean>) => {
    if (await work) onDone()
  }
  if (!days.length)
    return (
      <aside className={cn(adminCard, 'p-6 text-body text-muted-foreground')}>
        달력에서 날짜를 누르면 그날의 가격을 바꾸거나 예약을 막을 수 있어요. 점이 있는 날은 가격을 따로 정한 날이에요.
      </aside>
    )
  return (
    <aside className={cn(adminCard, 'divide-y divide-border')}>
      <h2 className="px-6 py-5 text-title-md">{room.name}, {days.length === 1 ? shortDay(days[0]) : `${days.length}일`}</h2>
      <div className="space-y-3 px-6 py-5">
        <NumberInput label="하룻밤 가격" unit="원" value={price} onChange={setPrice} />
        <Button type="button" className="h-11 w-full" disabled={calendar.busy || price < 1000} onClick={() => finish(calendar.actions.setPrice(room.id, days, price))}>가격 바꾸기</Button>
        {nights.some(({ special }) => special) ? (
          <Button type="button" variant="outline" className="h-11 w-full bg-card" disabled={calendar.busy} onClick={() => finish(calendar.actions.setPrice(room.id, days, null))}>요일 가격으로 되돌리기</Button>
        ) : null}
      </div>
      <div className="space-y-3 px-6 py-5">
        {free.length ? (
          <>
            <TextInput label="막는 까닭" value={reason} placeholder="마루 손질" helperText="손님에게는 보이지 않아요." onChange={(value) => setReason(value.slice(0, 60))} />
            <Button type="button" variant="outline" className="h-11 w-full bg-card" disabled={calendar.busy} onClick={() => finish(calendar.actions.block(room.id, free, reason))}>빈 날 {free.length}일 막기</Button>
          </>
        ) : null}
        {blocked.length ? <Button type="button" variant="outline" className="h-11 w-full bg-card" disabled={calendar.busy} onClick={() => finish(calendar.actions.unblock(room.id, blocked))}>막은 날 {blocked.length}일 열기</Button> : null}
        {!free.length && !blocked.length ? <p className="text-label text-muted-foreground">예약이 있는 날은 막을 수 없어요.</p> : null}
      </div>
    </aside>
  )
}
