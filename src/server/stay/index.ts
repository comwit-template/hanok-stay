import 'server-only'
import { z } from 'zod'
import { addDays, bookableUntil, buildNights, daysBetween, daysFrom, kstToday, type Day, type Night } from '@/lib/booking'
import { staySchema, type Booking, type Room, type RoomInput, type Stay } from '@/lib/stay'
import { kstDateTime } from '@/lib/kst'
import { ActionError } from '@/lib/utils'
import { config } from '@/server/config'
import { resourceRepository, siteRepository, slotRepository } from '@/server/repository'
import type { BookingRow } from '@/server/repository/booking'
import type { ResourceInput, ResourceRow } from '@/server/repository/resource'
import type { Rate } from '@/lib/booking'

type RoomContent = Pick<RoomInput, 'tagline' | 'size' | 'photos' | 'beds' | 'facilities' | 'notes'>

export async function readStay(): Promise<Stay> {
  const content = await siteRepository.find()
  if (!content) throw new ActionError('숙소 정보가 아직 없어요. 견본을 먼저 옮겨 주세요.')
  return staySchema.parse(JSON.parse(content))
}

const roomFields = (row: ResourceRow) => ({
  ...(JSON.parse(row.content) as RoomContent),
  name: row.name,
  basePeople: row.basePeople,
  maxPeople: row.maxPeople,
  extraPrice: row.extraPrice,
  minNights: row.minLength,
  maxNights: row.maxLength,
})

export const presentRoom = (row: ResourceRow, rates: Rate[]): Room => ({
  ...roomFields(row),
  id: row.id,
  slug: row.slug,
  fromPrice: Math.min(...rates.filter((rate) => rate.open).map((rate) => rate.price)),
})

const emptyWeek = Array.from({ length: 7 }, (_, day) => ({ day: String(day), open: false, price: 0 }))
export const presentRoomInput = (row: ResourceRow, rates: Rate[]): RoomInput => ({
  ...roomFields(row),
  active: row.active,
  rates: emptyWeek.map((blank) => {
    const rate = rates.find(({ day }) => day === blank.day)
    return rate ? { day: rate.day, open: rate.open, price: rate.price } : blank
  }),
})

/** 화면의 객실을 자원 한 줄로 바꾼다. 방은 밤 단위 자원이다. */
export function toResource(room: RoomInput): { input: ResourceInput; rates: Rate[] } {
  const { name, active, basePeople, maxPeople, extraPrice, minNights, maxNights, rates, ...content } = room
  return {
    rates,
    input: {
      name,
      active,
      basePeople,
      maxPeople,
      extraPrice,
      unit: 'night',
      minLength: minNights,
      maxLength: maxNights,
      content: JSON.stringify(content satisfies RoomContent),
    },
  }
}

export type NightDetail = Night & {
  /** 요일 가격 대신 그날만의 가격을 정했는지 */
  special: boolean
  /** 막은 까닭. 막지 않았으면 null */
  blocked: string | null
  booking: { id: string; name: string; status: string; people: number } | null
}

/** 여러 방의 밤을 읽는다. 예약한 사람이 들어 있으므로 손님 화면에는 `publicNights` 를 거쳐 내보낸다. */
export async function readNights(resourceIds: string[], from: Day, to: Day): Promise<Map<string, NightDetail[]>> {
  const days = daysFrom(from, to)
  const [rates, taken] = await Promise.all([
    resourceRepository.findRates(resourceIds, days),
    slotRepository.findTaken(resourceIds, from, to),
  ])
  return new Map(
    resourceIds.map((id) => {
      const mine = new Map(taken.filter((row) => row.resourceId === id).map((row) => [row.slot, row]))
      const states = new Map([...mine].map(([slot, row]) => [slot, row.booking ? 'booked' : 'closed'] as const))
      const own = rates.get(id) ?? []
      const special = new Set(own.map((rate) => rate.day))
      return [
        id,
        buildNights(own, states, from, to).map((night) => {
          const row = mine.get(night.day)
          return {
            ...night,
            special: special.has(night.day),
            blocked: row && !row.booking ? (row.reason ?? '') : null,
            booking: row?.booking ?? null,
          }
        }),
      ]
    }),
  )
}

export const publicNights = (nights: NightDetail[]): Night[] => nights.map(({ day, price, state }) => ({ day, price, state }))

/** 예약을 받는 기간. 오늘 밤부터 정해 둔 달까지. */
export function bookableRange(stay: Stay): { today: Day; until: Day } {
  const today = kstToday()
  return { today, until: bookableUntil(today, stay.bookableMonths) }
}

export const presentBooking = (row: BookingRow): Booking => ({
  id: row.id,
  code: row.code,
  roomId: row.resourceId,
  roomName: row.resourceName,
  start: row.startsAt,
  end: row.endsAt,
  nights: daysBetween(row.startsAt, row.endsAt),
  people: row.people,
  name: row.name,
  phone: row.phone,
  memo: row.memo,
  answers: JSON.parse(row.answers) as Booking['answers'],
  lines: JSON.parse(row.lines) as Booking['lines'],
  total: row.total,
  status: row.status,
  createdLabel: kstDateTime(row.createdAt).slice(0, -3),
})

/** 관리자가 한 번에 볼 수 있는 날짜 묶음 */
export const dayList = z
  .array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
  .min(1, '날짜를 골라 주세요.')
  .max(100, '한 번에 100일까지 고칠 수 있어요.')
export const nightRanges = (days: Day[]) => days.map((day) => ({ startsAt: day, endsAt: addDays(day, 1) }))

/** 올린 파일만 저장한다. 다른 사이트의 사진 주소는 받지 않는다. */
export function assertUploaded(value: unknown): void {
  if (Array.isArray(value)) return value.forEach(assertUploaded)
  if (!value || typeof value !== 'object') return
  const base = config.COMWIT_STORAGE_PUBLIC_BASE_URL?.replace(/\/$/, '')
  for (const [key, child] of Object.entries(value)) {
    if ((key === 'url' || key === 'thumb') && typeof child === 'string') {
      if (!base || !child.startsWith(`${base}/`))
        throw new ActionError('올린 사진만 쓸 수 있어요. 사진을 다시 올려 주세요.')
    } else assertUploaded(child)
  }
}

export const pageRequest = z.object({
  page: z.number().int().min(1).max(10000),
  limit: z.number().int().min(1).max(50),
})
export const recordId = z.uuid()

/** 입력 오류는 사람이 읽는 말로, 나머지 오류는 내용을 숨기고 돌려준다. SQL 오류에는 보낸 내용이 섞일 수 있다. */
export async function stayAction<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work()
  } catch (error) {
    if (error instanceof ActionError) throw error
    if (error instanceof z.ZodError)
      throw new ActionError(error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    console.error('[stay]', error instanceof Error ? error.name : 'UnknownError')
    throw new ActionError('요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.')
  }
}
