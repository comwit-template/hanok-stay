import type { Booking, BookingInput, StayCalendar } from '@/lib/stay'

export interface BookingAPI {
  /** 예약을 받는 기간의 모든 밤. 비었는지와 값만 주고 누가 예약했는지는 주지 않는다. */
  calendar: () => Promise<StayCalendar>
  /** 예약을 신청한다. 주인이 확정하기 전까지는 '신청' 이다. */
  create: (input: BookingInput) => Promise<Booking>
  /** 예약번호와 전화번호가 모두 맞을 때만 준다. */
  find: (code: string, phone: string) => Promise<Booking | null>
  /** 아직 확정되지 않은 신청을 손님이 취소한다. */
  cancel: (code: string, phone: string) => Promise<Booking>
}
