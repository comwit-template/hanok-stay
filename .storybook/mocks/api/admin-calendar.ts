import { fn } from 'storybook/test'
import { buildNights } from '../../../src/lib/booking'
import type { AdminCalendarAPI } from '../../../src/services/admin/api/calendar'
import { data } from './admin-data'

export const adminCalendar = {
  find: fn<AdminCalendarAPI['find']>(async (from, to) => ({
    today: data.today,
    rooms: data.rooms.map(({ id, name, active, rates }) => ({
      id,
      name,
      active,
      nights: buildNights(rates, new Map(), from, to).map((night) => {
        const booking = data.bookings.find((item) => item.roomId === id && item.status !== 'cancelled' && item.start <= night.day && night.day < item.end)
        const block = data.blocks.find((item) => item.roomId === id && item.start === night.day)
        const special = data.prices.get(`${id} ${night.day}`)
        return {
          ...night,
          price: special ?? night.price,
          special: special !== undefined,
          state: booking ? ('booked' as const) : block ? ('closed' as const) : night.state,
          blocked: block && !booking ? block.reason : null,
          booking: booking ? { id: booking.id, name: booking.name, status: booking.status, people: booking.people } : null,
        }
      }),
    })),
  })),
  setPrice: fn<AdminCalendarAPI['setPrice']>(async (roomId, days, price) => {
    for (const day of days) {
      if (price === null) data.prices.delete(`${roomId} ${day}`)
      else data.prices.set(`${roomId} ${day}`, price)
    }
  }),
  block: fn<AdminCalendarAPI['block']>(async (roomId, days, reason) => {
    data.blocks.push(...days.map((start) => ({ roomId, start, reason })))
  }),
  unblock: fn<AdminCalendarAPI['unblock']>(async (roomId, days) => {
    data.blocks = data.blocks.filter((item) => item.roomId !== roomId || !days.includes(item.start))
  }),
} satisfies AdminCalendarAPI
