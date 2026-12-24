import { model, query } from '@comwit/state'
import type { Booking, StayCalendar } from '@/lib/stay'
import { bookingApi, recentBookings } from '../source'
import type { BookingState } from './types'

export const booking = model<BookingState>({
  calendar: query<StayCalendar | null>({ initialData: null, queryFn: () => bookingApi.calendar() }),
  recent: query<Booking[]>({ initialData: [], queryFn: recentBookings }),
  shown: null,
  busy: false,
})
