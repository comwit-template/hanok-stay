import { describe, expect, it } from 'vitest'
import { addDays, daysFrom, isHoliday } from '@/lib/booking'
import { sampleData } from '@/lib/sample-stay'
import { isPeak, refundColumn, refundOn } from '@/lib/stay'

const { refund } = sampleData.stay
/** 며칠 전에 취소하면 몇 %를 빼는지 */
const percents = (start: string) => [12, 10, 9, 7, 6, 5, 4, 3, 2, 1, 0].map((before) => refundOn(refund, { start, total: 100000 }, addDays(start, -before)).percent)

describe('환불 표 (소비자분쟁해결기준 고시 제2025-14호 숙박업)', () => {
  it('비수기는 이틀 전까지 모두 돌려주고, 하루 전과 당일만 뺀다', () => {
    expect(percents('2026-11-04')).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 10, 20])
    expect(percents('2026-11-07')).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 20, 30])
  })
  it('성수기는 열흘 전부터 줄고, 표에 없는 이틀 전은 하루 전과 같다', () => {
    expect(percents('2026-12-29')).toEqual([0, 0, 10, 10, 30, 30, 50, 50, 80, 80, 80])
    expect(percents('2027-01-02')).toEqual([0, 0, 20, 20, 40, 40, 60, 60, 90, 90, 90])
  })
  it('성수기는 해를 넘기고, 금요일과 공휴일 전날은 주말로 본다', () => {
    expect(['2026-12-19', '2026-12-20', '2027-02-20', '2027-02-21', '2027-07-14', '2027-07-15', '2027-08-24', '2027-08-25'].map((day) => isPeak(refund.peaks, day))).toEqual([false, true, true, false, false, true, true, false])
    expect(['2027-03-04', '2027-03-05', '2027-02-28', '2027-02-25', '2026-12-31'].map((day) => refundColumn(refund, day))).toEqual(['offWeekday', 'offWeekend', 'offWeekend', 'offWeekday', 'peakWeekend'])
  })
  it('돌려줄 돈과 뺀 돈을 더하면 낸 돈이고, 들어온 뒤는 당일로 센다', () => {
    expect(refundOn(refund, { start: '2026-12-29', total: 385000 }, '2026-12-24')).toEqual({ percent: 30, fee: 115500, back: 269500 })
    expect(refundOn(refund, { start: '2026-12-29', total: 385000 }, '2026-12-30').percent).toBe(80)
  })
  it('성수기 예약은 확정하고 24시간 안이면 모두 돌려주되, 들어오는 날부터는 표를 따른다', () => {
    const on = (start: string, day: string) => refundOn(refund, { start, total: 100000 }, day, { justBooked: true }).percent
    expect([on('2026-12-29', '2026-12-28'), on('2026-12-29', '2026-12-29')]).toEqual([0, 80])
    expect(on('2026-11-04', '2026-11-03')).toBe(10)
  })
})

it('2027년 공휴일과 대체공휴일을 안다', () => {
  expect(daysFrom('2027-01-01', '2028-01-01').filter(isHoliday)).toEqual([
    '2027-01-01', '2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09', '2027-03-01', '2027-05-01', '2027-05-03', '2027-05-05', '2027-05-13', '2027-06-06',
    '2027-07-17', '2027-07-19', '2027-08-15', '2027-08-16', '2027-09-14', '2027-09-15', '2027-09-16', '2027-10-03', '2027-10-04', '2027-10-09', '2027-10-11',
    '2027-12-25', '2027-12-27',
  ])
})
