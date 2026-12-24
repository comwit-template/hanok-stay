'use client'

import { MinusIcon, PlusIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { won, type Room } from '@/lib/stay'
import { pageTitle } from '@/services/app/_components'

export function PeopleStep({ room, people, onChange }: { room: Room; people: number; onChange(people: number): void }) {
  const extra = Math.max(0, people - room.basePeople)
  return (
    <>
      <h1 className={pageTitle}>몇 분이 오세요?</h1>
      <p className="mt-2 text-body text-soft-foreground">{room.name}에는 {room.maxPeople}명까지 묵을 수 있어요. 아이도 한 명으로 세요.</p>
      <div className="mt-10 flex items-center gap-7">
        <Button type="button" variant="outline" className="size-14 rounded-full bg-card p-0" disabled={people <= 1} onClick={() => onChange(people - 1)} aria-label="한 명 줄이기">
          <MinusIcon className="size-5" />
        </Button>
        <output aria-live="polite" className="min-w-24 text-center font-serif text-[2.75rem] leading-none font-light tabular-nums">{people}명</output>
        <Button type="button" variant="outline" className="size-14 rounded-full bg-card p-0" disabled={people >= room.maxPeople} onClick={() => onChange(people + 1)} aria-label="한 명 늘리기">
          <PlusIcon className="size-5" />
        </Button>
      </div>
      <p className="mt-8 min-h-7 text-body text-soft-foreground">
        {extra ? `기준 ${room.basePeople}명을 넘어 하룻밤에 ${won(extra * room.extraPrice)}을 더해요.` : ''}
      </p>
      <ul className="mt-6 max-w-lg divide-y divide-border border-y border-border text-body">
        {room.beds.map((bed) => (
          <li key={bed.name} className="flex justify-between gap-4 py-3.5"><span>{bed.name}</span><span className="text-label text-muted-foreground">{bed.note}</span></li>
        ))}
      </ul>
    </>
  )
}
