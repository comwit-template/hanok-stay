import { addDays, addMonths, daysFrom, monthDays, monthOf, type Day } from './day'
import { rateOf, type Rate } from './rates'
import type { Night } from './stay-rules'

/** 가격과 찬 칸으로 달력을 만든다. 견본과 서버가 같은 함수를 쓴다. */
export function buildNights(
  rates: Rate[],
  taken: ReadonlyMap<string, 'booked' | 'closed'>,
  from: Day,
  to: Day,
): Night[] {
  return daysFrom(from, to).map((day) => {
    const rate = rateOf(rates, day)
    return { day, price: rate?.price ?? 0, state: taken.get(day) ?? (rate?.open ? 'open' : 'closed') }
  })
}

/** 예약을 받는 마지막 밤의 다음 날. 오늘이 24일이고 넉 달이면 넉 달 뒤 24일. */
export function bookableUntil(today: Day, months: number): Day {
  const days = monthDays(addMonths(monthOf(today), months))
  return addDays(days[Math.min(Number(today.slice(8)), days.length) - 1], 1)
}
