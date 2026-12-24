import type { z } from 'zod'
import type { Day, Night, PriceLine, StayRule } from '@/lib/booking'
import type * as schema from './schema'

export type Stay = z.infer<typeof schema.staySchema>
export type RoomInput = z.infer<typeof schema.roomSchema>
export type QuestionInput = z.infer<typeof schema.questionSchema>
export type BookingInput = z.infer<typeof schema.bookingSchema>
export type BookingStatus = z.infer<typeof schema.bookingStatus>

/** 손님 화면의 객실. fromPrice 는 여는 요일 가운데 가장 낮은 값이다. */
export type Room = Omit<RoomInput, 'rates' | 'active'> & StayRule & { id: string; slug: string; fromPrice: number }
export type Question = QuestionInput & { id: string }
/** 손님 화면이 쓰는 내용 전부. 객실 수가 적어 한 번에 읽는다. */
export type StayView = { stay: Stay; rooms: Room[]; questions: Question[] }

/** 예약을 받는 날까지의 밤. 누가 예약했는지는 담지 않는다. */
export type StayCalendar = { today: Day; rooms: Record<string, Night[]> }

export type Booking = {
  id: string
  code: string
  roomId: string
  roomName: string
  start: Day
  end: Day
  nights: number
  people: number
  name: string
  phone: string
  memo: string
  answers: { label: string; value: string }[]
  lines: PriceLine[]
  total: number
  status: BookingStatus
  createdLabel: string
}
