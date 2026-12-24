import { describe, expect, it } from 'vitest'
import {
  addDays, addMonths, arrivalNights, bookableUntil, buildNights, canStart, canStay, daysFrom, formatPhone, isDay, kstToday,
  mergeNights, monthDays, moonName, peopleProblem, quote, rangeProblem, slotsOf, type Night, type StayRule,
} from '@/lib/booking'
import { bookingCode, nightNote, readCode } from '@/lib/stay'

const rule: StayRule = { basePeople: 2, maxPeople: 4, extraPrice: 30000, minNights: 1, maxNights: 3 }
const today = '2026-12-24'
const nights = (states: string): Night[] =>
  [...states].map((state, index) => ({
    day: addDays(today, index),
    price: 100000 + index,
    state: state === 'o' ? 'open' : state === 'x' ? 'booked' : 'closed',
  }))

describe('한국 날짜', () => {
  it('보는 곳의 시간대와 상관없이 한국 날짜를 쓴다', () => {
    expect(kstToday(new Date('2026-12-24T14:59:59Z'))).toBe('2026-12-24')
    expect(kstToday(new Date('2026-12-24T15:00:00Z'))).toBe('2026-12-25')
  })
  it('해와 윤년을 넘겨 더하고, 없는 날짜를 가려낸다', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect([isDay('2028-02-29'), isDay('2027-02-29'), isDay('2026-1-1'), isDay('없음')]).toEqual([true, false, false, false])
    expect(addMonths('2026-11', 3)).toBe('2027-02')
    expect(monthDays('2027-02')).toHaveLength(28)
  })
  it('예약을 받는 마지막 밤은 정한 달 뒤 같은 날이다', () => {
    expect(bookableUntil('2026-12-24', 4)).toBe('2027-04-25')
    expect(bookableUntil('2026-10-31', 4)).toBe('2027-03-01')
  })
})

describe('차지하는 칸', () => {
  it('밤 단위는 나가는 날을 세지 않는다', () => {
    expect(slotsOf('night', '2026-12-30', '2027-01-02')).toEqual(['2026-12-30', '2026-12-31', '2027-01-01'])
    expect(slotsOf('night', '2026-12-30', '2026-12-30')).toEqual([])
  })
  it('시간 단위는 10분씩 세고 끝 시각을 세지 않는다', () => {
    expect(slotsOf('time', '2026-12-24T09:40', '2026-12-24T10:10')).toEqual(['2026-12-24T09:40', '2026-12-24T09:50', '2026-12-24T10:00'])
    expect(slotsOf('time', '2026-12-24T23:50', '2026-12-25T00:10')).toEqual(['2026-12-24T23:50', '2026-12-25T00:00'])
    expect(() => slotsOf('time', '2026-12-24T09:05', '2026-12-24T10:00')).toThrow('10분')
  })
})

describe('묵을 수 있는지', () => {
  const check = (states: string, start: number, count: number, change: Partial<StayRule> = {}) =>
    rangeProblem({ ...rule, ...change }, nights(states), { start: addDays(today, start), end: addDays(today, start + count) }, today)
  it('빈 밤만 이어서 고를 수 있다', () => {
    expect(check('oooo', 0, 3)).toBeNull()
    expect(check('ooxo', 0, 2)).toBeNull()
    expect(check('ooxo', 0, 3)).toContain('이미 찬')
    expect(check('o-oo', 0, 2)).toContain('이미 찬')
  })
  it('지난 날짜, 거꾸로 된 날짜, 받지 않는 날짜를 막는다', () => {
    expect(check('oooo', -1, 2)).toContain('지난')
    expect(check('oooo', 1, 0)).toContain('나가는 날')
    expect(check('oooo', 3, 2)).toContain('아직')
  })
  it('최소와 최대 숙박일, 최대 인원을 지킨다', () => {
    expect(check('ooooo', 0, 1, { minNights: 2 })).toBe('2박부터 예약할 수 있어요.')
    expect(check('ooooo', 0, 4)).toBe('3박까지 예약할 수 있어요.')
    expect([peopleProblem(rule, 4), peopleProblem(rule, 5), peopleProblem(rule, 0), peopleProblem(rule, 1.5)]).toEqual([
      null, '4명까지 묵을 수 있어요.', '인원을 골라 주세요.', '인원을 골라 주세요.',
    ])
  })
  it('최소 숙박을 채울 수 없는 날은 들어오는 날로 고를 수 없다', () => {
    const rooms = [{ rule: { ...rule, minNights: 2 }, nights: nights('oxooo') }]
    expect([0, 1, 2, 3, 4].map((index) => canStart(rooms, addDays(today, index), today))).toEqual([false, false, true, true, false])
  })
  it('비어 있어도 들어올 수 없는 밤은 마감으로, 값은 들어올 수 있는 방의 것으로 보여 준다', () => {
    // 1월 1일처럼 두 밤부터 받는 방만 비었는데 다음 밤이 찬 날. 첫 화면과 예약 달력이 이 함수의 같은 말을 쓴다.
    const two = { rule: { ...rule, minNights: 2 }, nights: nights('oxoox').map((night) => ({ ...night, price: 440000 })) }
    const notes = (rooms: Parameters<typeof arrivalNights>[0]) => arrivalNights(rooms, today).map(nightNote)
    expect(notes([two])).toEqual(['마감', '마감', '44만', '마감', '마감'])
    // 더 싼 방이 비어 있어도 그날 들어올 수 없으면 그 값을 적지 않는다.
    const cheap = { rule: { ...rule, minNights: 2 }, nights: nights('oxxxx') }
    expect(notes([cheap, { rule, nights: nights('o---o').map((night) => ({ ...night, price: 330000 })) }])).toEqual(['33만', '마감', '마감', '마감', '33만'])
    expect(notes([{ rule, nights: nights('--') }])).toEqual(['쉼', '쉼'])
  })
  it('여러 방 가운데 하나라도 되면 묵을 수 있고, 방을 옮겨 가며 묵지는 않는다', () => {
    const rooms = [{ rule, nights: nights('ox') }, { rule, nights: nights('xo') }]
    expect(canStay(rooms, { start: today, end: addDays(today, 1) }, today)).toBe(true)
    expect(canStay(rooms, { start: today, end: addDays(today, 2) }, today)).toBe(false)
    expect(mergeNights([{ rule, nights: nights('ox-x') }, { rule, nights: nights('xx--') }]).map(({ state }) => state)).toEqual(['open', 'booked', 'closed', 'booked'])
  })
})

describe('가격', () => {
  it('밤마다의 값과 추가 인원을 더한다', () => {
    const price = quote(rule, nights('ooo'), { start: today, end: addDays(today, 2) }, 3)
    expect(price).toEqual({ nights: 2, lines: [{ label: '2박', amount: 200001 }, { label: '추가 인원 1명', amount: 60000 }], total: 260001 })
  })
  it('날짜로 정한 값이 요일보다 먼저고, 막거나 예약된 칸이 가장 먼저다', () => {
    const rates = [...'0123456'].map((day) => ({ day, open: day !== '1', price: 10 }))
    const made = buildNights([...rates, { day: '2026-12-25', open: true, price: 99 }], new Map([['2026-12-26', 'booked' as const]]), '2026-12-24', '2026-12-29')
    expect(made.map(({ price, state }) => [price, state])).toEqual([[10, 'open'], [99, 'open'], [10, 'booked'], [10, 'open'], [10, 'closed']])
  })
})

it('실제 보름과 그믐에 이름을 붙인다', () => {
  const named = (name: string) => daysFrom('2026-09-20', '2027-03-01').filter((day) => moonName(day) === name)
  // 2026-09-26, 10-26, 11-24, 12-24, 2027-01-22, 02-21 의 보름(한국 시간)
  expect(named('보름')).toEqual(['2026-09-26', '2026-10-26', '2026-11-24', '2026-12-24', '2027-01-22', '2027-02-20'])
  expect(named('그믐')).toHaveLength(5)
})

it('전화번호와 예약번호를 같은 모양으로 맞춘다', () => {
  expect(['01012345678', '0212345678', '021234567', '0101', '010-1234-56789'].map(formatPhone)).toEqual([
    '010-1234-5678', '02-1234-5678', '02-123-4567', '010-1', '010-1234-5678',
  ])
  const code = bookingCode()
  expect(code).toMatch(/^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/)
  expect(readCode(` ${code.toLowerCase().replace('-', ' ')} `)).toBe(code)
})
