import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { Database } from '@/server/db'
import { temporaryDb } from './helpers'

const context = vi.hoisted(() => ({ db: null as Database | null }))
vi.mock('@/server/db', () => ({ getDb: async () => context.db! }))

import { sampleFiles, seedStay } from '../scripts/seed/stay'
import { sampleBooking, sampleData, sampleStayApi } from '@/lib/sample-stay'
import { questionRepository, resourceRepository, siteRepository } from '@/server/repository'
import { booking } from '@/services/app/api/booking'
import { stay } from '@/services/app/api/stay'

const BASE = 'https://assets.invalid'
const uploads = Object.fromEntries(sampleFiles().map((file) => [file, BASE + file]))
/** 저장소 주소와 새로 붙은 id 만 빼면 견본과 같아야 한다. */
const same = (value: unknown) =>
  JSON.parse(JSON.stringify(value), function (key, child) {
    if (key === 'id') return undefined
    return typeof child === 'string' ? child.replace(BASE, '') : child
  })

const everything = sampleData.rooms.length + sampleData.questions.length

let close: () => void
beforeEach(async () => {
  const temporary = await temporaryDb()
  context.db = temporary.db
  close = temporary.close
})
afterEach(() => close())

it('옮긴 뒤 손님 화면의 내용이 견본과 같다', async () => {
  expect(await seedStay(uploads)).toEqual({ added: everything, stayKept: false })
  const [mine, theirs] = await Promise.all([stay.find(), sampleStayApi.find()])
  expect(same(mine)).toEqual(same(theirs))
})

it('달력의 날짜와 값이 견본과 같고, 견본 예약은 옮기지 않아 모든 밤이 비어 있다', async () => {
  await seedStay(uploads)
  const [mine, theirs, { rooms }] = await Promise.all([booking.calendar(), sampleBooking.calendar(), stay.find()])
  for (const { id, slug } of rooms) {
    expect(mine.rooms[id].map(({ day, price }) => [day, price])).toEqual(theirs.rooms[slug].map(({ day, price }) => [day, price]))
    expect(mine.rooms[id].every(({ state }) => state === 'open')).toBe(true)
  }
})

it('다시 실행해도 두 번 들어가지 않고, 고치거나 지운 것을 되돌리지 않는다', async () => {
  await seedStay(uploads)
  const { stay: content, questions } = await stay.find()
  await siteRepository.save({ ...content, name: '우리 집' })
  await questionRepository.saveAll([{ ...questions[0], label: '고친 질문' }])
  const [room] = await resourceRepository.findAll()
  const { id: _id, ...input } = room
  await resourceRepository.update(room.id, { ...input, name: '고친 방', active: false }, [{ day: '0', open: true, price: 1 }])

  expect(await seedStay(uploads)).toEqual({ added: 0, stayKept: true })
  const after = await stay.find()
  expect(after.stay.name).toBe('우리 집')
  expect(after.questions.map(({ label }) => label)).toEqual(['고친 질문'])
  expect(after.rooms).toHaveLength(sampleData.rooms.length - 1)
  expect((await resourceRepository.findRates([room.id])).get(room.id)!.find(({ day }) => day === '0')!.price).toBe(1)
})

it('사진을 다 올리지 못했으면 아무것도 넣지 않고, 다음 실행이 채운다', async () => {
  const missing = { ...uploads }
  delete missing[sampleFiles()[0]]
  await expect(seedStay(missing)).rejects.toThrow('아직 올리지 않은')
  expect(await resourceRepository.findAll()).toEqual([])
  expect((await seedStay(uploads)).added).toBe(everything)
})
