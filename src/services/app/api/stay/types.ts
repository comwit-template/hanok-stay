import type { StayView } from '@/lib/stay'

export interface StayAPI {
  /** 숙소 정보, 객실, 예약할 때 묻는 것. 모든 손님 화면이 함께 쓴다. */
  find: () => Promise<StayView>
}
