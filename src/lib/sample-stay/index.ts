import {
  bookableUntil,
  buildNights,
  daysBetween,
  daysFrom,
  formatPhone,
  kstToday,
  peopleProblem,
  quote,
  rangeProblem,
} from '@/lib/booking'
import { kstDateTime } from '@/lib/kst'
import { bookingCode, bookingSchema, readAnswers, readCode, type Booking, type Room } from '@/lib/stay'
import type { BookingAPI } from '@/services/app/api/booking'
import type { StayAPI } from '@/services/app/api/stay'
import { questions, rooms as items, stay } from './items'
import { keepBookings, keptBookings } from './kept'
import { sampleTaken } from './occupancy'

const rooms: Room[] = items.map(({ rates, active: _active, ...room }) => ({
  ...room,
  id: room.slug,
  fromPrice: Math.min(...rates.map((rate) => rate.price)),
}))

/** 테스트, 스토리, `pnpm seed:stay` 가 함께 쓰는 견본 내용 */
export const sampleData = { stay, rooms: items, questions }

export const sampleStayApi: StayAPI = {
  find: async () => structuredClone({ stay, rooms, questions }),
}

function calendar(now = new Date()) {
  const today = kstToday(now)
  const until = bookableUntil(today, stay.bookableMonths)
  const mine = keptBookings().filter(({ status }) => status !== 'cancelled')
  return {
    today,
    rooms: Object.fromEntries(
      items.map(({ slug, rates }, index) => {
        const taken = sampleTaken(index, today, until)
        for (const { roomId, start, end } of mine)
          if (roomId === slug) for (const day of daysFrom(start, end)) taken.set(day, 'booked')
        return [slug, buildNights(rates, taken, today, until)]
      }),
    ),
  }
}

const same = (booking: Booking, code: string, phone: string) =>
  booking.code === readCode(code) && booking.phone === formatPhone(phone)

/** 실제 API 와 같은 모양의 견본 예약. 규칙은 서버와 같은 함수로 본다. */
export const sampleBooking: BookingAPI = {
  calendar: async () => calendar(),
  async create(input) {
    const parsed = bookingSchema.safeParse(input)
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    const { roomId, start, end, people, answers, total, agreed: _agreed, ...guest } = parsed.data
    const room = rooms.find(({ id }) => id === roomId)
    if (!room) throw new Error('현재 예약할 수 없는 객실입니다.')
    const { today, rooms: all } = calendar()
    const nights = all[roomId]
    const problem = rangeProblem(room, nights, { start, end }, today) ?? peopleProblem(room, people)
    if (problem) throw new Error(problem)
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new Error(read.error)
    const price = quote(room, nights, { start, end }, people)
    if (price.total !== total) throw new Error('숙박 요금이 변경됐습니다. 날짜를 다시 확인해 주세요.')
    const code = bookingCode()
    const booking: Booking = {
      ...guest,
      id: code,
      code,
      roomId,
      roomName: room.name,
      start,
      end,
      nights: daysBetween(start, end),
      people,
      answers: read.answers,
      lines: price.lines,
      total,
      status: 'requested',
      createdLabel: kstDateTime(new Date()).slice(0, -3),
    }
    keepBookings([booking, ...keptBookings()])
    return booking
  },
  find: async (code, phone) => keptBookings().find((booking) => same(booking, code, phone)) ?? null,
  async cancel(code, phone) {
    const found = keptBookings().find((booking) => same(booking, code, phone))
    if (!found) throw new Error('저장한 내역을 찾을 수 없습니다.')
    const cancelled: Booking = { ...found, status: 'cancelled' }
    keepBookings(keptBookings().map((booking) => (booking.id === found.id ? cancelled : booking)))
    return cancelled
  },
}

export { keptBookings } from './kept'
export { sampleStays, sampleTaken } from './occupancy'
