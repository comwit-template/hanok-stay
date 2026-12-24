import type { Day, Night } from '@/lib/booking'
import type { BookingStatus } from '@/lib/stay'

export type AdminNight = Night & {
  /** 요일 가격 대신 그날만의 가격을 정했는지 */
  special: boolean
  /** 막은 까닭. 막지 않았으면 null */
  blocked: string | null
  booking: { id: string; name: string; status: BookingStatus; people: number } | null
}
export type AdminCalendar = { today: Day; rooms: { id: string; name: string; active: boolean; nights: AdminNight[] }[] }

export interface AdminCalendarAPI {
  /** from 부터 to 앞까지 모든 객실의 밤 */
  find: (from: Day, to: Day) => Promise<AdminCalendar>
  /** 고른 날만의 가격. null 이면 요일 가격으로 되돌린다. */
  setPrice: (roomId: string, days: Day[], price: number | null) => Promise<void>
  /** 예약을 받지 않게 막는다. 예약이 하나라도 있으면 아무 날도 막지 않는다. */
  block: (roomId: string, days: Day[], reason: string) => Promise<void>
  unblock: (roomId: string, days: Day[]) => Promise<void>
}
