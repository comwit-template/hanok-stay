import { daysBetween, isHolidayEve, weekday, type Day } from '@/lib/booking'
import type { Stay } from './types'

export type RefundColumn = 'offWeekday' | 'offWeekend' | 'peakWeekday' | 'peakWeekend'
export const REFUND_COLUMNS: Record<RefundColumn, string> = {
  offWeekday: '비수기 주중',
  offWeekend: '비수기 주말',
  peakWeekday: '성수기 주중',
  peakWeekend: '성수기 주말',
}
type Refund = Stay['refund']

/** 성수기인지. 기간은 '12-20'처럼 달과 날로 적고 해를 넘겨도 된다. */
export function isPeak(peaks: Refund['peaks'], day: Day): boolean {
  const date = day.slice(5)
  return peaks.some(({ from, until }) => (from <= until ? from <= date && date <= until : date >= from || date <= until))
}
/** 환불 표에서 볼 칸. 주말은 금·토요일 밤과 공휴일 전날 밤이고, 들어오는 날로 정한다. */
export function refundColumn(refund: Refund, start: Day): RefundColumn {
  const weekend = [5, 6].includes(weekday(start)) || isHolidayEve(start)
  if (isPeak(refund.peaks, start)) return weekend ? 'peakWeekend' : 'peakWeekday'
  return weekend ? 'offWeekend' : 'offWeekday'
}

/** 10 → 10일 전까지, 0 → 당일 */
export const refundWhen = (days: number): string => (days ? `${days}일 전까지` : '당일')
/** 빼는 비율을 돌려드리는 비율로 적는다. 0 → 전액, 10 → 90% */
export const refundBack = (percent: number): string => (percent ? (percent < 100 ? `${100 - percent}%` : '없음') : '전액')

/**
 * cancelled 에 취소하면 돌려드릴 돈. 표의 '3일 전까지'와 '1일 전까지' 사이인 이틀 전은 뒤의 줄을 따른다.
 * justBooked 는 확정하고 24시간이 지나지 않은 예약. 성수기에는 모두 돌려드리고, 들어오는 날 0시부터는 표를 따른다.
 */
export function refundOn(
  refund: Refund,
  { start, total }: { start: Day; total: number },
  cancelled: Day,
  { justBooked = false }: { justBooked?: boolean } = {},
): { percent: number; fee: number; back: number } {
  const left = Math.max(0, daysBetween(cancelled, start))
  const row = refund.rows.toSorted((a, b) => b.days - a.days).find(({ days }) => days <= left)
  const free = justBooked && left > 0 && isPeak(refund.peaks, start)
  const percent = free || !row ? 0 : row[refundColumn(refund, start)]
  const fee = Math.round((total * percent) / 100)
  return { percent, fee, back: total - fee }
}
