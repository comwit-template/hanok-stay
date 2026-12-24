import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Database } from '@/server/db'
import { bookings, resourceSlots } from '@/server/db/schema'
import { temporaryDb } from './helpers'
import { stayFixture } from './stay-fixture'

const context = vi.hoisted(() => ({
  db: null as Database | null,
  session: null as { user: { id: string; role: string; banned: boolean } } | null,
}))
vi.mock('@/server/db', () => ({ getDb: async () => context.db! }))
vi.mock('@/server/auth/admin', () => ({ getAdminServerSession: async () => context.session }))

import { sampleFiles, seedStay } from '../scripts/seed/stay'
import { addDays, daysFrom, kstToday, quote } from '@/lib/booking'
import type { BookingInput, Room } from '@/lib/stay'
import { bookingRepository, resourceRepository, slotRepository } from '@/server/repository'
import { adminBooking } from '@/services/admin/api/booking'
import { adminCalendar } from '@/services/admin/api/calendar'
import { adminMedia } from '@/services/admin/api/media'
import { adminRoom } from '@/services/admin/api/room'
import { adminStay } from '@/services/admin/api/stay'
import { booking } from '@/services/app/api/booking'
import { stay } from '@/services/app/api/stay'

const BASE = 'https://assets.invalid'
const uploads = Object.fromEntries(sampleFiles().map((file) => [file, BASE + file]))
const today = kstToday()
const day = (offset: number) => addDays(today, offset)
const all = { page: 1, limit: 20 }

let close: () => void
let rooms: Record<string, Room>
let phone = 0

/** 손님이 화면에서 보내는 것과 같은 신청. 값은 달력에서 읽어 계산한다. */
async function request(slug: string, start: number, end: number, change: Partial<BookingInput> = {}): Promise<BookingInput> {
  const room = rooms[slug]
  const calendar = await booking.calendar()
  const people = change.people ?? 2
  const { questions } = await stay.find()
  return {
    roomId: room.id,
    start: day(start),
    end: day(end),
    people,
    name: '김달',
    // 한 번호로 보낼 수 있는 횟수에 걸리지 않게 번호를 바꾼다.
    phone: `010-0000-${String(++phone).padStart(4, '0')}`,
    memo: '',
    answers: Object.fromEntries(questions.map(({ id, options }) => [id, options[0]])),
    total: quote(room, calendar.rooms[room.id], { start: day(start), end: day(end) }, people).total,
    agreed: true,
    ...change,
  }
}
const book = async (...args: Parameters<typeof request>) => booking.create(await request(...args))
const takenSlots = () => context.db!.select().from(resourceSlots)

beforeEach(async () => {
  const temporary = await temporaryDb()
  context.db = temporary.db
  context.session = { user: { id: 'admin', role: 'admin', banned: false } }
  close = temporary.close
  vi.stubEnv('COMWIT_STORAGE_PUBLIC_BASE_URL', BASE)
  await seedStay(uploads, stayFixture)
  rooms = Object.fromEntries((await stay.find()).rooms.map((room) => [room.slug, room]))
})
afterEach(() => {
  close()
  vi.unstubAllEnvs()
})

describe('같은 방을 두 번 예약할 수 없다', () => {
  it('같은 밤을 원하는 요청 여덟 개가 동시에 와도 하나만 저장된다', async () => {
    const inputs = await Promise.all(Array.from({ length: 8 }, () => request('bandal', 3, 5)))
    const results = await Promise.allSettled(inputs.map((input) => booking.create(input)))
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
    for (const result of results)
      if (result.status === 'rejected') expect(String(result.reason)).toMatch(/방금 다른 분|이미 찬/)
    expect(await context.db!.select().from(bookings)).toHaveLength(1)
    expect(await takenSlots()).toHaveLength(2)
  })
  it('화면 검사를 모두 지나친 뒤에도 DB 가 겹친 밤을 막는다', async () => {
    const row = (code: string, start: number, end: number) => ({
      code, resourceId: rooms.bandal.id, startsAt: day(start), endsAt: day(end), people: 2,
      name: '김달', phone: '010-0000-0000', memo: '', answers: '[]', lines: '[]', total: 1,
    })
    const made = await Promise.all([
      bookingRepository.create('night', row('AAAA-AAAA', 3, 6)),
      bookingRepository.create('night', row('BBBB-BBBB', 5, 8)),
    ])
    expect(made.filter(Boolean)).toHaveLength(1)
    // 거절된 예약은 예약 줄도, 겹치지 않은 나머지 밤도 남기지 않는다.
    expect(await context.db!.select().from(bookings)).toHaveLength(1)
    expect(await takenSlots()).toHaveLength(3)
  })
  it('앞 손님이 나가는 날 바로 들어올 수 있고, 뒤 손님이 들어오는 날 나갈 수 있다', async () => {
    await book('choseung', 4, 6)
    await expect(book('choseung', 6, 8)).resolves.toMatchObject({ status: 'requested', nights: 2 })
    await expect(book('choseung', 2, 4)).resolves.toMatchObject({ status: 'requested' })
    await expect(book('choseung', 5, 7)).rejects.toThrow('이미 찬')
  })
  it('나가는 날과 들어오는 날이 같은 두 요청이 동시에 와도 둘 다 받는다', async () => {
    const inputs = [await request('choseung', 4, 6), await request('choseung', 6, 7)]
    await expect(Promise.all(inputs.map((input) => booking.create(input)))).resolves.toHaveLength(2)
  })
  it('다른 방은 같은 날 예약할 수 있다', async () => {
    await book('bandal', 3, 5)
    await expect(book('choseung', 3, 5)).resolves.toBeTruthy()
  })
  it('시간 단위 자원도 겹치면 막고, 끝나는 시각에 바로 이어서 받는다', async () => {
    const { input } = { input: { name: '1번 자리', unit: 'time' as const, active: true, basePeople: 1, maxPeople: 1, extraPrice: 0, minLength: 30, maxLength: 60, content: '{}' } }
    const seat = (await resourceRepository.create(input, [{ day: '1', open: true, price: 50000, opensAt: 600, closesAt: 1200 }]))!
    const at = (code: string, from: string, to: string) =>
      bookingRepository.create('time', {
        code, resourceId: seat.id, startsAt: `2027-01-04T${from}`, endsAt: `2027-01-04T${to}`, people: 1,
        name: '김달', phone: '010-0000-0000', memo: '', answers: '[]', lines: '[]', total: 50000,
      })
    expect(await at('T1', '10:00', '10:50')).toBeTruthy()
    expect(await at('T2', '10:40', '11:20')).toBeNull()
    expect(await at('T3', '10:50', '11:40')).toBeTruthy()
    expect(await slotRepository.block(seat.id, 'time', [{ startsAt: '2027-01-04T11:30', endsAt: '2027-01-04T13:00' }], '점심')).toBe(false)
    expect(await slotRepository.block(seat.id, 'time', [{ startsAt: '2027-01-04T12:00', endsAt: '2027-01-04T13:00' }], '점심')).toBe(true)
    expect(await at('T4', '12:50', '13:20')).toBeNull()
  })
})

describe('서버가 규칙을 지킨다', () => {
  it('지난 날짜, 최소 숙박, 최대 인원, 예약을 받지 않는 먼 날짜를 거절한다', async () => {
    await expect(book('choseung', -1, 1, { total: 1 })).rejects.toThrow('지난 날짜')
    await expect(book('ondal', 3, 4)).rejects.toThrow('2박부터')
    await expect(book('choseung', 3, 4, { people: 3 })).rejects.toThrow('2명까지')
    await expect(book('choseung', 200, 201, { total: 1 })).rejects.toThrow('아직 예약을 받지 않는')
    await expect(book('choseung', 3, 4, { start: '2026-02-30' })).rejects.toThrow('날짜를 골라')
    expect(await context.db!.select().from(bookings)).toHaveLength(0)
  })
  it('손님이 보낸 값을 믿지 않고, 동의와 필수 질문을 확인한다', async () => {
    await expect(book('choseung', 3, 4, { total: 1000 })).rejects.toThrow('가격이 바뀌었어요')
    await expect(book('choseung', 3, 4, { agreed: false as true })).rejects.toThrow('동의')
    await expect(book('choseung', 3, 4, { answers: {} })).rejects.toThrow('답해 주세요')
    await expect(book('choseung', 3, 4, { phone: '1234' })).rejects.toThrow('전화번호')
  })
  it('한 번호로 한 시간에 다섯 번까지만 받는다', async () => {
    for (let index = 0; index < 5; index++) await book('choseung', 3 + index, 4 + index, { phone: '010-1111-1111' })
    await expect(book('choseung', 9, 10, { phone: '010-1111-1111' })).rejects.toThrow('전화로 문의')
  })
  it('공개 달력에는 누가 예약했는지 나오지 않는다', async () => {
    await book('bandal', 3, 5, { name: '비밀손님' })
    const calendar = await booking.calendar()
    expect(JSON.stringify(calendar)).not.toContain('비밀손님')
    expect(calendar.rooms[rooms.bandal.id].slice(2, 6).map(({ state }) => state)).toEqual(['open', 'booked', 'booked', 'open'])
    expect(Object.keys(calendar.rooms[rooms.bandal.id][0])).toEqual(['day', 'price', 'state'])
  })
})

describe('예약의 상태', () => {
  it('손님은 예약번호와 전화번호가 모두 맞아야 보고, 확정 전까지만 취소한다', async () => {
    const mine = await book('bandal', 3, 5)
    expect(await booking.find(mine.code.toLowerCase(), mine.phone.replaceAll('-', ''))).toMatchObject({ id: mine.id })
    expect(await booking.find(mine.code, '010-9999-9999')).toBeNull()
    await adminBooking.setStatus(mine.id, 'requested', 'confirmed')
    await expect(booking.cancel(mine.code, mine.phone)).rejects.toThrow('전화로 취소')
    const other = await book('choseung', 3, 5)
    expect(await booking.cancel(other.code, other.phone)).toMatchObject({ status: 'cancelled' })
    await expect(book('choseung', 3, 5)).resolves.toBeTruthy()
  })
  it('취소하면 밤이 다시 열리고, 그 사이 찼으면 되살릴 수 없다', async () => {
    const first = await book('bandal', 3, 5)
    await adminBooking.setStatus(first.id, 'requested', 'cancelled')
    expect(await takenSlots()).toHaveLength(0)
    const second = await book('bandal', 4, 6)
    await expect(adminBooking.setStatus(first.id, 'cancelled', 'requested')).rejects.toThrow('다른 예약이 들어온')
    await adminBooking.setStatus(second.id, 'requested', 'cancelled')
    await adminBooking.setStatus(first.id, 'cancelled', 'requested')
    expect((await takenSlots()).map(({ slot }) => slot).sort()).toEqual([day(3), day(4)])
  })
  it('화면에서 보던 상태가 아니면 바꾸지 않는다', async () => {
    const mine = await book('bandal', 3, 5)
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await expect(adminBooking.setStatus(mine.id, 'requested', 'confirmed')).rejects.toThrow('그 사이 상태가')
    await expect(adminBooking.setStatus(mine.id, 'cancelled', 'done')).rejects.toThrow('이 상태로는')
  })
  it('손님의 취소와 주인의 확정이 동시에 와도 하나만 이긴다', async () => {
    const mine = await book('bandal', 3, 5)
    await Promise.allSettled([booking.cancel(mine.code, mine.phone), adminBooking.setStatus(mine.id, 'requested', 'confirmed')])
    const { status } = (await adminBooking.find(mine.id))!
    expect(await takenSlots()).toHaveLength(status === 'cancelled' ? 0 : 2)
  })
  it('목록에서 상태와 이름으로 찾고, 마친 예약만 완전히 지운다', async () => {
    const mine = await book('bandal', 3, 5, { name: '김보름' })
    await book('choseung', 3, 5)
    expect(await adminBooking.counts()).toEqual({ requested: 2, confirmed: 0, cancelled: 0, done: 0 })
    expect((await adminBooking.findAll({ status: null, search: '보름' }, all)).items).toMatchObject([{ id: mine.id, roomName: '반달' }])
    expect((await adminBooking.findAll({ status: 'done', search: '' }, all)).total).toBe(0)
    await adminBooking.setNote(mine.id, '늦게 도착')
    await expect(adminBooking.remove(mine.id)).rejects.toThrow('마친 예약만')
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await adminBooking.remove(mine.id)
    expect(await adminBooking.find(mine.id)).toBeNull()
  })
})

describe('관리자', () => {
  it('로그인하지 않으면 아무것도 읽거나 쓰지 못한다', async () => {
    const mine = await book('bandal', 3, 5)
    const content = await adminStay.find()
    const [room] = await adminRoom.findAll()
    for (const session of [null, { user: { id: 'x', role: 'user', banned: false } }, { user: { id: 'x', role: 'admin', banned: true } }]) {
      context.session = session
      for (const work of [
        () => adminBooking.findAll({ status: null, search: '' }, all),
        () => adminBooking.find(mine.id),
        () => adminBooking.counts(),
        () => adminBooking.setStatus(mine.id, 'requested', 'confirmed'),
        () => adminBooking.setNote(mine.id, ''),
        () => adminBooking.remove(mine.id),
        () => adminCalendar.find(day(0), day(7)),
        () => adminCalendar.setPrice(room.id, [day(3)], 5000),
        () => adminCalendar.block(room.id, [day(3)], ''),
        () => adminCalendar.unblock(room.id, [day(3)]),
        () => adminRoom.findAll(),
        () => adminRoom.save(room.id, room),
        () => adminRoom.reorder([room.id]),
        () => adminStay.find(),
        () => adminStay.save(content),
        () => adminMedia.prepare('image/webp'),
      ])
        await expect(work()).rejects.toThrow('관리자 로그인이 필요해요.')
    }
  })
  it('날짜별 가격이 손님 달력과 신청 금액에 바로 쓰이고 되돌릴 수 있다', async () => {
    const { id } = rooms.choseung
    const before = (await booking.calendar()).rooms[id][5].price
    await adminCalendar.setPrice(id, [day(5), day(6)], 300000)
    expect((await booking.calendar()).rooms[id].slice(5, 7).map(({ price }) => price)).toEqual([300000, 300000])
    expect((await book('choseung', 5, 6)).total).toBe(300000)
    await adminCalendar.setPrice(id, [day(5)], null)
    expect((await booking.calendar()).rooms[id][5].price).toBe(before)
  })
  it('막은 날은 예약되지 않고, 예약이 섞인 날은 하나도 막지 않는다', async () => {
    const { id } = rooms.bandal
    await adminCalendar.block(id, [day(3), day(4)], '마루 손질')
    await expect(book('bandal', 4, 6)).rejects.toThrow('이미 찬')
    await adminCalendar.unblock(id, [day(4)])
    await book('bandal', 4, 6)
    await expect(adminCalendar.block(id, [day(5), day(7)], '')).rejects.toThrow('이미 예약')
    const nights = (await adminCalendar.find(day(3), day(8))).rooms.find((room) => room.id === id)!.nights
    expect(nights.map(({ state, blocked, booking: made }) => [state, blocked, made?.name])).toEqual([
      ['closed', '마루 손질', undefined], ['booked', null, '김달'], ['booked', null, '김달'], ['open', null, undefined], ['open', null, undefined],
    ])
  })
  it('예약과 막기가 동시에 와도 한쪽만 된다', async () => {
    const input = await request('bandal', 3, 5)
    const results = await Promise.allSettled([booking.create(input), adminCalendar.block(rooms.bandal.id, [day(4)], '')])
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
  })
  it('객실을 고치고 숨기고 차례를 바꾼다. 남은 예약이 있으면 숨기지 않는다', async () => {
    const list = await adminRoom.findAll()
    const bandal = list.find(({ name }) => name === '반달')!
    const { id, ...room } = bandal
    await adminRoom.save(id, { ...room, name: '반달채', rates: room.rates.map((rate) => (rate.day === '1' ? { ...rate, open: false } : rate)) })
    await adminRoom.reorder([id, ...list.filter((item) => item.id !== id).map((item) => item.id)])
    expect((await stay.find()).rooms[0].name).toBe('반달채')
    const monday = daysFrom(today, day(7)).findIndex((value) => new Date(`${value}T00:00:00Z`).getUTCDay() === 1)
    expect((await booking.calendar()).rooms[id][monday].state).toBe('closed')
    await adminCalendar.setPrice(id, [day(monday)], 100000)
    await book('bandal', monday, monday + 1)
    await expect(adminRoom.save(id, { ...room, active: false })).rejects.toThrow('남은 예약')
    await expect(adminRoom.save(id, { ...room, photos: [{ ...room.photos[0], url: 'https://other.invalid/a.webp' }] })).rejects.toThrow('올린 사진만')
    await adminRoom.save(null, { ...room, name: '그믐', active: true })
    expect((await stay.find()).rooms.at(-1)!.name).toBe('그믐')
  })
  it('숙소 정보와 예약 질문을 고치면 손님 화면과 신청에 바로 쓰인다', async () => {
    const content = await adminStay.find()
    await adminStay.save({
      stay: { ...content.stay, name: '새 이름', bookableMonths: 1 },
      questions: [{ ...content.questions[1], label: '아침 드시나요?' }, { id: null, label: '차 번호', kind: 'text', options: [], required: false }],
    })
    const saved = await stay.find()
    expect(saved.stay.name).toBe('새 이름')
    expect(saved.questions.map(({ label }) => label)).toEqual(['아침 드시나요?', '차 번호'])
    const calendar = await booking.calendar()
    expect(calendar.rooms[rooms.bandal.id].length).toBeLessThan(33)
    const made = await book('bandal', 3, 4, { answers: { [saved.questions[0].id]: '괜찮아요', [saved.questions[1].id]: '12가 3456' } })
    expect(made.answers).toEqual([{ label: '아침 드시나요?', value: '괜찮아요' }, { label: '차 번호', value: '12가 3456' }])
  })
})
