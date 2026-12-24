import { weekday, type Day } from './day'

/**
 * 자원의 가격과 운영일. day 가 '0'(일)~'6'(토)이면 요일마다, 날짜면 그날만의 값이다.
 * 날짜로 정한 것이 요일보다 먼저다. 시간 단위 업종은 opensAt·closesAt(그날 0시부터 분)까지 쓴다.
 */
export type Rate = { day: string; open: boolean; price: number; opensAt?: number; closesAt?: number }

export function rateOf(rates: Rate[], day: Day): Rate | null {
  return rates.find((rate) => rate.day === day) ?? rates.find((rate) => rate.day === String(weekday(day))) ?? null
}
