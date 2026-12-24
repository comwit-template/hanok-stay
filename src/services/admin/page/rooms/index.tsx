'use client'

import { useState } from 'react'
import { ArrowDownIcon, ArrowUpIcon, PlusIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/lib/components/ui/sheet'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { won, type RoomInput } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { AdminPage, AdminPageHeader, adminCard, moved } from '@/services/admin/_components'
import { useAdminRoom } from '@/services/admin/state/room'
import { RoomForm } from './room-form'

const blank = (): RoomInput => ({
  name: '', tagline: '', size: '', photos: [], beds: [{ name: '', note: '' }], facilities: [], notes: [],
  basePeople: 2, maxPeople: 2, extraPrice: 0, minNights: 1, maxNights: 7, active: true,
  rates: Array.from({ length: 7 }, (_, day) => ({ day: String(day), open: true, price: 0 })),
})

export default function AdminRooms() {
  const room = useAdminRoom((state) => ({ rooms: state.rooms.load(), actions: state.actions }))
  const [editing, setEditing] = useState<{ id: string | null; room: RoomInput } | null>(null)
  const { data, isSuccess, isError, error } = room.rooms
  return (
    <AdminPage>
      <AdminPageHeader title="객실과 사진" action={<Button type="button" className="h-11 px-5" onClick={() => setEditing({ id: null, room: blank() })}><PlusIcon /> 객실 더하기</Button>} />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      <ul className="space-y-4">
        {!isSuccess && !isError ? [0, 1, 2].map((index) => <li key={index}><Skeleton className="h-44 w-full rounded-card" /></li>) : null}
        {data.map(({ id, ...item }, index) => {
          const prices = item.rates.filter((rate) => rate.open).map((rate) => rate.price)
          const move = (to: number) => room.actions.reorder(moved(data, index, to).map((other) => other.id))
          return (
            <li key={id} className={cn(adminCard, 'grid gap-5 p-4 sm:grid-cols-[15rem_1fr] sm:p-5', !item.active && 'bg-secondary')}>
              <img src={item.photos[0].thumb ?? item.photos[0].url} alt="" className="aspect-[3/2] w-full object-cover" />
              <div className="flex min-w-0 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-title-lg font-normal">{item.name}{item.active ? null : <span className="ml-2 text-label text-muted-foreground">숨김</span>}</h2>
                    <p className="mt-0.5 text-body-sm text-soft-foreground">{item.tagline}</p>
                  </div>
                  <span className="flex shrink-0">
                    <Button type="button" variant="ghost" size="icon" disabled={index === 0} onClick={() => move(index - 1)} aria-label={`${item.name} 앞으로`}><ArrowUpIcon /></Button>
                    <Button type="button" variant="ghost" size="icon" disabled={index === data.length - 1} onClick={() => move(index + 1)} aria-label={`${item.name} 뒤로`}><ArrowDownIcon /></Button>
                  </span>
                </div>
                <p className="mt-3 text-label text-muted-foreground tabular-nums">
                  기준 {item.basePeople}명, 최대 {item.maxPeople}명 · {item.minNights}박부터 · {prices.length ? `${won(Math.min(...prices))} – ${won(Math.max(...prices))}` : '여는 요일 없음'}
                </p>
                <div className="mt-4 flex flex-1 items-end justify-between gap-3">
                  <ul className="flex min-w-0 gap-1.5 overflow-hidden" aria-label={`사진 ${item.photos.length}장`}>
                    {item.photos.slice(1, 6).map((photo) => <li key={photo.url}><img src={photo.thumb ?? photo.url} alt="" className="h-12 w-16 object-cover" /></li>)}
                  </ul>
                  <Button type="button" variant="outline" className="h-11 bg-card px-5" onClick={() => setEditing({ id, room: item })} aria-label={`${item.name} 고치기`}>고치기</Button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <Sheet open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent side="right" glassVariant="frosted" className="flex w-full flex-col gap-0 bg-background p-0 sm:max-w-2xl">
          <SheetHeader className="border-b border-border px-6 py-5">
            <SheetTitle className="text-title-lg">{editing?.id ? `${editing.room.name} 고치기` : '객실 더하기'}</SheetTitle>
            <SheetDescription className="sr-only">저장하면 사이트에 바로 보여요.</SheetDescription>
          </SheetHeader>
          {editing ? <RoomForm key={editing.id} id={editing.id} initial={editing.room} onClose={() => setEditing(null)} /> : null}
        </SheetContent>
      </Sheet>
    </AdminPage>
  )
}
