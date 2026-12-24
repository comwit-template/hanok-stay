import { addDays, daysBetween, daysFrom, type Day } from './day'

/** 달력 한 칸. open 은 빈 방, booked 는 예약된 밤, closed 는 쉬는 밤. */
export type Night = { day: Day; price: number; state: 'open' | 'booked' | 'closed' }

/** 예약할 때 지키는 숙소의 규칙. 화면, 견본, 서버가 모두 이 파일로 판단한다. */
export type StayRule = {
  basePeople: number
  maxPeople: number
  extraPrice: number
  minNights: number
  maxNights: number
}
export type StayRange = { start: Day; end: Day }
export type PriceLine = { label: string; amount: number }
export type Quote = { nights: number; lines: PriceLine[]; total: number }

const nightOf = (nights: Night[], day: Day): Night | undefined => {
  const first = nights[0]
  if (!first) return undefined
  const night = nights[daysBetween(first.day, day)]
  return night?.day === day ? night : nights.find((item) => item.day === day)
}

/** 이 날짜로 묵을 수 없으면 이유를, 묵을 수 있으면 null 을 준다. 인원은 따로 본다. */
export function rangeProblem(rule: StayRule, nights: Night[], { start, end }: StayRange, today: Day): string | null {
  if (start < today) return '지난 날짜는 예약할 수 없어요.'
  const count = daysBetween(start, end)
  if (count < 1) return '나가는 날을 들어오는 날 뒤로 골라 주세요.'
  const stay = daysFrom(start, end).map((day) => nightOf(nights, day))
  if (stay.some((night) => !night)) return '아직 예약을 받지 않는 날짜예요.'
  if (stay.some((night) => night!.state !== 'open')) return '고른 날짜에 이미 찬 밤이 있어요.'
  if (count < rule.minNights) return `${rule.minNights}박부터 예약할 수 있어요.`
  if (count > rule.maxNights) return `${rule.maxNights}박까지 예약할 수 있어요.`
  return null
}

export function peopleProblem(rule: StayRule, people: number): string | null {
  if (!Number.isInteger(people) || people < 1) return '인원을 골라 주세요.'
  return people > rule.maxPeople ? `${rule.maxPeople}명까지 묵을 수 있어요.` : null
}

/** 밤마다의 값과 추가 인원 값을 더한다. */
export function quote(rule: StayRule, nights: Night[], range: StayRange, people: number): Quote {
  const stay = daysFrom(range.start, range.end).map((day) => nightOf(nights, day)?.price ?? 0)
  const extra = Math.max(0, people - rule.basePeople)
  const lines: PriceLine[] = [
    { label: `${stay.length}박`, amount: stay.reduce((sum, price) => sum + price, 0) },
    ...(extra && rule.extraPrice
      ? [{ label: `추가 인원 ${extra}명`, amount: extra * rule.extraPrice * stay.length }]
      : []),
  ]
  return { nights: stay.length, lines, total: lines.reduce((sum, line) => sum + line.amount, 0) }
}

export type RoomNights = { rule: StayRule; nights: Night[] }

/** 그날 들어올 수 있는지. 최소 숙박을 채울 만큼 이어서 비어 있는 방이 하나라도 있어야 한다. */
export const canStart = (rooms: RoomNights[], day: Day, today: Day): boolean =>
  rooms.some(({ rule, nights }) => !rangeProblem(rule, nights, { start: day, end: addDays(day, rule.minNights) }, today))

export const canStay = (rooms: RoomNights[], range: StayRange, today: Day): boolean =>
  rooms.some(({ rule, nights }) => !rangeProblem(rule, nights, range, today))

/** 여러 방을 한 달력으로 본다. 빈 방이 하나라도 있으면 가장 낮은 값을, 없으면 마감을 보여 준다. */
export function mergeNights(rooms: RoomNights[]): Night[] {
  return (rooms[0]?.nights ?? []).map(({ day }, index) => {
    const all = rooms.map(({ nights }) => nights[index])
    const open = all.filter((night) => night.state === 'open')
    if (open.length) return { day, state: 'open', price: Math.min(...open.map((night) => night.price)) }
    return { day, price: 0, state: all.some((night) => night.state === 'booked') ? 'booked' : 'closed' }
  })
}

/**
 * 들어오는 날로 본 달력. 첫 화면과 예약 달력이 함께 쓴다.
 * 비어 있어도 최소 숙박을 채울 수 없으면 마감이고, 값은 그날 들어올 수 있는 방 가운데 가장 낮은 값이다.
 */
export function arrivalNights(rooms: RoomNights[], today: Day): Night[] {
  return mergeNights(rooms).map((night) => {
    if (night.state !== 'open') return night
    const free = rooms.filter((room) => canStart([room], night.day, today))
    return free.length
      ? { ...night, price: Math.min(...free.map(({ nights }) => nightOf(nights, night.day)!.price)) }
      : { day: night.day, price: 0, state: 'booked' }
  })
}
