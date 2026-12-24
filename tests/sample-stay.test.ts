import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { sampleFiles } from '../scripts/seed/stay'
import { addDays, bookableUntil, buildNights, canStart, daysFrom, mergeNights, quote } from '@/lib/booking'
import { sampleBooking, sampleData, sampleStayApi, sampleTaken } from '@/lib/sample-stay'
import { SETUP_PROMPT } from '@/lib/setup-prompt'
import { questionSchema, roomSchema, staySchema } from '@/lib/stay'

const { stay, rooms, questions } = sampleData

describe('견본', () => {
  it('관리자 입력 한도 안에 있다', () => {
    expect(staySchema.safeParse(stay).error).toBeUndefined()
    for (const { slug, ...room } of rooms) expect(roomSchema.safeParse(room).error, slug).toBeUndefined()
    for (const { id, ...question } of questions) expect(questionSchema.safeParse(question).error, id).toBeUndefined()
  })
  it('쓰는 사진이 모두 있고, 쓰지 않는 사진이 없다', () => {
    const used = sampleFiles()
    expect(used.filter((file) => !existsSync(`public${file}`))).toEqual([])
    expect(readdirSync('public/stay').filter((file) => !used.includes(`/stay/${file}`))).toEqual([])
  })
  it('연락처와 계좌가 자리표시다', () => {
    expect([stay.contact.phone, stay.contact.businessNumber, stay.bank.account]).toEqual(['010-0000-0000', '000-00-00000', '000-000-000000'])
  })
  it('세팅 프롬프트가 어디서나 같은 문장이다', () => {
    // 문서에서는 줄을 나누고 인용 표시를 붙이므로 그것만 지우고 비교한다.
    const flat = (file: string) => readFileSync(file, 'utf8').replaceAll(/\n\s*>?\s*/g, ' ').replaceAll(/ +/g, ' ')
    for (const file of ['README.md', 'AGENTS.md']) expect(flat(file), file).toContain(SETUP_PROMPT)
  })
})

describe('견본 예약 현황', () => {
  // 두 해 동안 하루도 빠짐없이 그날 처음 연 것처럼 본다.
  const openings = daysFrom('2026-12-24', '2028-12-24')
  const calendarOn = (today: string) => {
    const until = bookableUntil(today, stay.bookableMonths)
    return rooms.map((room, index) => ({ rule: room, nights: buildNights(room.rates, sampleTaken(index, today, until), today, until) }))
  }
  it('언제 열어도 빈 밤과 찬 밤이 섞여 있다', () => {
    for (const today of openings) {
      const calendar = calendarOn(today)
      const fortnight = mergeNights(calendar).slice(0, 14).filter(({ state }) => state === 'open').length
      expect(fortnight, `${today} 첫 화면`).toBeGreaterThanOrEqual(9)
      expect(fortnight, `${today} 첫 화면`).toBeLessThan(14)
      for (const { nights } of calendar) {
        const share = nights.slice(0, 30).filter(({ state }) => state === 'open').length / 30
        expect(share, today).toBeGreaterThan(0.45)
        expect(share, today).toBeLessThan(0.85)
      }
      expect(daysFrom(today, addDays(today, 7)).some((day) => canStart(calendar, day, today)), today).toBe(true)
    }
  })
  it('같은 날짜는 언제 봐도 같은 모습이다', () => {
    const [early, late] = ['2026-12-24', '2026-12-30'].map((from) => sampleTaken(1, from, '2027-02-01'))
    for (const day of daysFrom('2026-12-30', '2027-02-01')) expect(late.get(day)).toBe(early.get(day))
  })
})

describe('견본 예약', () => {
  it('브라우저 저장이 막혀도 신청, 찾기, 취소가 이어지고 신청한 밤이 찬다', async () => {
    const { rooms: views, questions: asked } = await sampleStayApi.find()
    const room = views.find(({ slug }) => slug === 'choseung')!
    const { today, rooms: nights } = await sampleBooking.calendar()
    const start = daysFrom(today, addDays(today, 20)).find((day) => canStart([{ rule: room, nights: nights[room.id] }], day, today))!
    const range = { start, end: addDays(start, 1) }
    const input = {
      ...range, roomId: room.id, people: 2, name: '김달', phone: '01000000000', memo: '',
      answers: Object.fromEntries(asked.map(({ id, options }) => [id, options[0]])),
      total: quote(room, nights[room.id], range, 2).total, agreed: true as const,
    }
    const made = await sampleBooking.create(input)
    expect(made).toMatchObject({ roomName: '초승', status: 'requested', phone: '010-0000-0000' })
    await expect(sampleBooking.create(input)).rejects.toThrow('이미 찬')
    expect(await sampleBooking.find(made.code, '010-0000-0000')).toEqual(made)
    expect(await sampleBooking.cancel(made.code, made.phone)).toMatchObject({ status: 'cancelled' })
    await expect(sampleBooking.create(input)).resolves.toBeTruthy()
  })
  it('아무 데도 요청을 보내지 않는다', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch')
    await sampleStayApi.find()
    await sampleBooking.calendar()
    expect(fetch).not.toHaveBeenCalled()
  })
})
