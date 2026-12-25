import { addDays, weekday, type Day } from './day'

/** 음력 명절의 양력 날짜. 2030년 뒤는 이 표에 더한다. */
const LUNAR: Record<string, { seollal: Day; buddha: Day; chuseok: Day }> = {
  '2026': { seollal: '2026-02-17', buddha: '2026-05-24', chuseok: '2026-09-25' },
  '2027': { seollal: '2027-02-07', buddha: '2027-05-13', chuseok: '2027-09-15' },
  '2028': { seollal: '2028-01-27', buddha: '2028-05-02', chuseok: '2028-10-03' },
  '2029': { seollal: '2029-02-13', buddha: '2029-05-20', chuseok: '2029-09-22' },
  '2030': { seollal: '2030-02-03', buddha: '2030-05-09', chuseok: '2030-09-12' },
}
/** 토요일이나 일요일과 겹치면 다음 평일에 쉬는 날 */
const MOVED = ['03-01', '05-01', '05-05', '07-17', '08-15', '10-03', '10-09', '12-25']
const FIXED = ['01-01', '06-06']

const years = new Map<string, ReadonlySet<Day>>()

/** 한 해의 공휴일. 대체공휴일까지 넣는다. 선거일과 임시공휴일은 들어 있지 않다. */
function holidaysOf(year: string): ReadonlySet<Day> {
  const known = years.get(year)
  if (known) return known
  const lunar = LUNAR[year]
  const feasts = lunar ? [lunar.seollal, lunar.chuseok].map((day) => [addDays(day, -1), day, addDays(day, 1)]) : []
  const singles = [...MOVED.map((date) => `${year}-${date}`), ...(lunar ? [lunar.buddha] : [])]
  const days = new Set([...FIXED.map((date) => `${year}-${date}`), ...singles, ...feasts.flat()])
  const rest = (day: Day) => {
    let next = day
    while (days.has(next) || weekday(next) === 0 || weekday(next) === 6) next = addDays(next, 1)
    days.add(next)
  }
  // 설과 추석은 일요일이나 다른 공휴일과, 나머지는 토요일과도 겹치면 하루를 더 쉰다.
  for (const feast of feasts) if (feast.some((day) => weekday(day) === 0 || singles.includes(day))) rest(feast[2])
  for (const day of singles.toSorted()) if (weekday(day) === 0 || weekday(day) === 6) rest(day)
  years.set(year, days)
  return days
}

export const isHoliday = (day: Day): boolean => holidaysOf(day.slice(0, 4)).has(day)
/** 다음 날이 공휴일인 밤. 환불 표에서 주말로 본다. */
export const isHolidayEve = (day: Day): boolean => isHoliday(addDays(day, 1))
