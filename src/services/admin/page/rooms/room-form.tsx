'use client'

import { useState } from 'react'
import { WEEKDAYS } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import { Switch } from '@/lib/components/ui/switch'
import { fieldErrors } from '@/lib/form-errors'
import { roomSchema, type RoomInput } from '@/lib/stay'
import { ImagesField, NumberInput, RowsEditor, TextInput } from '@/services/admin/_components'
import { useAdminRoom } from '@/services/admin/state/room'

const lines = (value: string) => value.split('\n')
const filled = (list: string[]) => list.map((line) => line.trim()).filter(Boolean)

export function RoomForm({ id, initial, onClose }: { id: string | null; initial: RoomInput; onClose(): void }) {
  const admin = useAdminRoom((state) => ({ busy: state.busy, actions: state.actions }))
  const [room, setRoom] = useState(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (change: Partial<RoomInput>) => {
    setErrors({})
    setRoom((now) => ({ ...now, ...change }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const value = { ...room, facilities: filled(room.facilities), notes: filled(room.notes) }
    const found = fieldErrors(roomSchema, value)
    setErrors(found ?? {})
    if (!found && (await admin.actions.save(id, value))) onClose()
  }
  const problem = Object.values(errors)[0]

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
        <ImagesField label="사진" images={room.photos} onChange={(photos) => set({ photos })} error={errors.photos} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="이름" value={room.name} onChange={(name) => set({ name })} error={errors.name} />
          <TextInput label="크기" value={room.size} placeholder="9평" onChange={(size) => set({ size })} error={errors.size} />
          <div className="sm:col-span-2"><TextInput label="한 줄 소개" value={room.tagline} onChange={(tagline) => set({ tagline })} error={errors.tagline} /></div>
          <NumberInput label="기준 인원" unit="명" value={room.basePeople} onChange={(basePeople) => set({ basePeople })} error={errors.basePeople} />
          <NumberInput label="최대 인원" unit="명" value={room.maxPeople} onChange={(maxPeople) => set({ maxPeople })} error={errors.maxPeople} />
          <NumberInput label="최소 숙박" unit="박" value={room.minNights} onChange={(minNights) => set({ minNights })} error={errors.minNights} />
          <NumberInput label="최대 숙박" unit="박" value={room.maxNights} onChange={(maxNights) => set({ maxNights })} error={errors.maxNights} />
          <NumberInput label="추가 인원, 하룻밤 한 명" unit="원" value={room.extraPrice} onChange={(extraPrice) => set({ extraPrice })} error={errors.extraPrice} />
        </div>
        <fieldset>
          <legend className="text-title-sm">요일마다의 하룻밤 가격</legend>
          <ul className="mt-3 grid gap-x-4 gap-y-3 sm:grid-cols-2">
            {room.rates.map((rate, index) => {
              const change = (next: Partial<typeof rate>) => set({ rates: room.rates.map((other, i) => (i === index ? { ...other, ...next } : other)) })
              return (
                <li key={rate.day} className="grid grid-cols-[1fr_auto] items-end gap-3">
                  <NumberInput label={`${WEEKDAYS[index]}요일 밤`} unit="원" value={rate.price} onChange={(price) => change({ price })} />
                  <Label className="flex h-11 items-center gap-2 text-label"><Checkbox checked={rate.open} onCheckedChange={(open) => change({ open: open === true })} /> 열기</Label>
                </li>
              )
            })}
          </ul>
          {errors.rates ? <p role="alert" className="mt-2 text-caption text-destructive">{errors.rates}</p> : null}
        </fieldset>
        <div>
          <p className="mb-3 text-title-sm">잠자리</p>
          <RowsEditor rows={room.beds} noun="잠자리" blank={() => ({ name: '', note: '' })} onChange={(beds) => set({ beds })}>
            {(bed, change) => (
              <>
                <TextInput label="무엇" value={bed.name} onChange={(name) => change({ name })} />
                <TextInput label="덧붙이는 말" value={bed.note} onChange={(note) => change({ note })} />
              </>
            )}
          </RowsEditor>
          {errors.beds ? <p role="alert" className="mt-2 text-caption text-destructive">{errors.beds}</p> : null}
        </div>
        <TextInput label="시설" multiline helperText="한 줄에 하나씩 적어 주세요." value={room.facilities.join('\n')} onChange={(value) => set({ facilities: lines(value) })} error={errors.facilities} />
        <TextInput label="이 객실의 안내" multiline helperText="한 줄에 하나씩 적어 주세요." value={room.notes.join('\n')} onChange={(value) => set({ notes: lines(value) })} error={errors.notes} />
        <Label className="flex min-h-11 items-center justify-between gap-3 border-t border-border pt-5 text-body font-medium">
          사이트에 보이고 예약 받기
          <Switch checked={room.active} onCheckedChange={(active) => set({ active })} />
        </Label>
      </div>
      <div className="border-t border-border px-6 py-4">
        {problem ? <p role="alert" className="mb-3 text-label text-destructive">{problem}</p> : null}
        <div className="flex gap-3">
          <Button type="submit" disabled={admin.busy} className="h-12 flex-1">{admin.busy ? '저장하는 중…' : '저장'}</Button>
          <Button type="button" variant="outline" className="h-12 bg-card px-6" onClick={onClose}>닫기</Button>
        </div>
      </div>
    </form>
  )
}
