'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { quote } from '@/lib/booking'
import { phoneSchema, readAnswers } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { container, useNights } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { useStay } from '@/services/app/state/stay'
import { ConfirmStep } from './confirm-step'
import { DateStep } from './date-step'
import { emptyGuest, GuestStep, type Guest, type GuestErrors } from './guest-step'
import { NextBar } from './next-bar'
import { PeopleStep } from './people-step'
import { RoomStep } from './room-step'
import { Steps } from './steps'
import { PriceLines, Summary } from './summary'
import { STEPS, useDraft } from './use-draft'

/** 날짜 → 객실 → 인원 → 예약자 → 확인. 고른 것은 주소에, 예약자 정보는 이 화면에만 둔다. */
export default function Reserve() {
  const stay = useStay((state) => ({ view: state.view.suspend() }))
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const router = useRouter()
  const { rooms = [], questions = [], stay: info } = stay.view.data ?? {}
  const { today, nights, failed } = useNights(rooms)
  const draft = useDraft(rooms, nights, today)
  const [guest, setGuest] = useState<Guest>(emptyGuest)
  const [errors, setErrors] = useState<GuestErrors>({})
  if (!info) return null

  const { start, end, room, people, step, go } = draft
  const roomNights = nights?.find(({ id }) => id === room?.id)?.nights
  const price = room && roomNights && start && end && people ? quote(room, roomNights, { start, end }, people) : null

  function checkGuest(): boolean {
    const phone = phoneSchema.safeParse(guest.phone)
    const read = readAnswers(questions, guest.answers)
    const found: GuestErrors = {
      name: guest.name.trim() ? undefined : '이름을 적어 주세요.',
      phone: phone.success ? undefined : '전화번호를 확인해 주세요.',
      answers: 'error' in read ? read.error : undefined,
      agreed: guest.agreed ? undefined : '계속하려면 동의가 필요합니다.',
    }
    setErrors(found)
    const first = (['name', 'phone', 'answers', 'agreed'] as const).find((key) => found[key])
    if (first) document.getElementById(`guest-${first}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    return !first
  }

  async function next() {
    if (step === 'guest' && !checkGuest()) return
    if (step !== 'confirm') return go({ step: STEPS[STEPS.indexOf(step) + 1], ...(room && people ? { people } : {}) }, 'push')
    if (!room || !start || !end || !people || !price) return
    if (!guest.agreed || !checkGuest()) return go({ step: 'guest' }, 'push')
    const sent = await booking.actions.request({ ...guest, roomId: room.id, start, end, people, total: price.total, agreed: true })
    if (sent) router.push('/booking')
  }

  const ready = step === 'date' ? end !== null : step === 'room' ? room !== null : true
  const bar = { step, ready, busy: booking.busy, draft, price, onNext: next }

  return (
    <div className={cn(container, 'pt-5 pb-36 sm:pt-10 lg:pb-24')}>
      <Steps draft={draft} />
      <div className="mt-7 grid gap-10 sm:mt-10 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <div className="min-w-0">
          {failed ? <p role="alert" className="text-body text-destructive">{failed}</p> : null}
          {step === 'date' ? <DateStep draft={draft} nights={nights} today={today} /> : null}
          {step === 'room' && nights ? <RoomStep draft={draft} nights={nights} total={rooms.length} /> : null}
          {step === 'people' && room && people ? <PeopleStep room={room} people={people} onChange={(count) => go({ people: count })} /> : null}
          {step === 'guest' ? (
            <GuestStep
              guest={guest}
              questions={questions}
              errors={errors}
              onChange={(change) => {
                setErrors({})
                setGuest((now) => ({ ...now, ...change }))
              }}
            />
          ) : null}
          {step === 'confirm' && room && start && end && people ? (
            <ConfirmStep draft={{ start, end, room, people }} guest={guest} questions={questions} stay={info} />
          ) : null}
          {price && (step === 'people' || step === 'confirm') ? (
            <div className="lg:hidden" aria-live="polite"><PriceLines price={price} /></div>
          ) : null}
        </div>
        <Summary {...bar} />
      </div>
      <NextBar {...bar} />
    </div>
  )
}
