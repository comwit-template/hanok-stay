import { z } from 'zod'
import { isDay } from '@/lib/booking/day'
import { formatPhone, isPhone } from '@/lib/booking/phone'

/**
 * 화면, 관리자 입력, DB, 견본이 함께 쓰는 내용의 모양과 입력 한도.
 * 새 칸은 여기에 먼저 더하고 관리자 입력 화면과 견본(`src/lib/sample-stay`)을 함께 고친다.
 */
const text = (max: number, name: string) =>
  z.string().trim().min(1, `${name} 칸을 채워 주세요.`).max(max, `${name} 칸은 ${max}자까지 쓸 수 있어요.`)
const optional = (max: number) => z.string().trim().max(max, `${max}자까지 쓸 수 있어요.`)
const link = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || value.startsWith('https://'), 'https:// 로 시작하는 주소를 넣어 주세요.')
const percent = z.number().min(0).max(100)
const won = z.number().int('숫자로 적어 주세요.').min(0, '0보다 큰 값을 적어 주세요.').max(100_000_000)

export const imageSchema = z.object({
  url: z.string().min(1).max(500),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  thumb: z.string().max(500).optional(),
})
const day = z.string().refine(isDay, '날짜를 골라 주세요.')
/** 달과 날. 성수기처럼 해마다 되풀이되는 기간에 쓴다. */
const yearDay = z.string().refine((value) => /^\d{2}-\d{2}$/.test(value) && isDay(`2028-${value}`), '12-20처럼 달과 날을 적어 주세요.')
const guides = (max: number) =>
  z.array(z.object({ title: text(30, '제목'), text: text(300, '내용') })).max(max)

/** 숙소 정보와 첫 화면. 한 벌만 있어서 JSON 하나로 저장한다. */
export const staySchema = z.object({
  name: text(20, '숙소 이름'),
  hero: z.object({ title: text(40, '첫 화면 글'), image: imageSchema, mobileImage: imageSchema }),
  /** 첫 화면 아래 공지 한 줄. 끄거나 기간이 지나면 사라진다. 날짜를 비우면 기간이 없다. */
  notice: z.object({ on: z.boolean(), text: optional(60), from: day.or(z.literal('')), until: day.or(z.literal('')) }),
  day: z.object({
    title: text(40, '제목'),
    scenes: z
      .array(z.object({ time: text(12, '때'), text: text(40, '글'), image: imageSchema }))
      .max(6, '여섯 장까지 넣을 수 있어요.'),
  }),
  /** 같은 자리에서 찍은 마당. 날씨 이름을 누르면 사진이 바뀐다. */
  yard: z.object({
    title: text(40, '제목'),
    scenes: z.array(z.object({ name: text(12, '이름'), image: imageSchema })).max(6, '여섯 장까지 넣을 수 있어요.'),
  }),
  hours: z.object({
    checkIn: z.string().regex(/^\d{2}:\d{2}$/, '시간을 골라 주세요.'),
    checkOut: z.string().regex(/^\d{2}:\d{2}$/, '시간을 골라 주세요.'),
  }),
  /** 오늘부터 몇 달 뒤까지 예약을 받는지 */
  bookableMonths: z.number().int().min(1, '한 달부터 정할 수 있어요.').max(12, '열두 달까지 정할 수 있어요.'),
  house: guides(12),
  /** 들어오는 날보다 며칠 앞서 취소했는지에 따라 빼는 비율(%). days 0 은 당일. */
  refund: z.object({
    peaks: z.array(z.object({ from: yearDay, until: yearDay })).max(6),
    rows: z
      .array(z.object({ days: z.number().int().min(0).max(90), offWeekday: percent, offWeekend: percent, peakWeekday: percent, peakWeekend: percent }))
      .max(10)
      .refine((rows) => new Set(rows.map(({ days }) => days)).size === rows.length, '같은 날이 두 줄 있어요.')
      .refine((rows) => rows.some(({ days }) => days === 0), '당일(0일) 줄이 있어야 해요.'),
    notes: z.array(text(200, '환불 안내')).max(8),
  }),
  around: z.object({
    title: text(40, '제목'),
    places: z
      .array(
        z.object({
          name: text(20, '이름'),
          distance: text(30, '거리'),
          text: text(120, '소개'),
          image: imageSchema,
          /** 약도 위의 자리(왼쪽 위에서 %) */
          x: percent,
          y: percent,
        }),
      )
      .max(12),
  }),
  location: z.object({
    address: text(100, '주소'),
    map: imageSchema,
    mapUrl: link,
    x: percent,
    y: percent,
    guides: guides(6),
  }),
  bank: z.object({ bank: text(20, '은행'), account: text(40, '계좌번호'), holder: text(30, '예금주') }),
  contact: z.object({
    phone: text(20, '전화'),
    hours: optional(60),
    email: optional(80),
    owner: optional(20),
    businessNumber: optional(20),
    lodgingNumber: optional(40),
  }),
})

const weekRates = z
  .array(z.object({ day: z.string().regex(/^[0-6]$/), open: z.boolean(), price: won }))
  .length(7, '요일마다 가격을 정해 주세요.')
  .refine((rates) => rates.every((rate, index) => rate.day === String(index)), '요일마다 가격을 정해 주세요.')
  .refine((rates) => rates.every((rate) => !rate.open || rate.price > 0), '여는 요일에는 가격을 적어 주세요.')

/** 객실 하나. 값과 규칙은 칸으로, 소개와 사진은 JSON 으로 저장한다. */
export const roomSchema = z
  .object({
    name: text(20, '이름'),
    tagline: text(60, '한 줄 소개'),
    size: text(20, '크기'),
    photos: z.array(imageSchema).min(1, '사진을 한 장 넘게 넣어 주세요.').max(20, '사진은 20장까지 넣을 수 있어요.'),
    beds: z.array(z.object({ name: text(30, '잠자리'), note: optional(40) })).min(1, '잠자리를 적어 주세요.').max(8),
    facilities: z.array(text(30, '시설')).max(24),
    notes: z.array(text(160, '안내')).max(8),
    basePeople: z.number().int().min(1, '기준 인원을 적어 주세요.').max(30),
    maxPeople: z.number().int().min(1).max(30),
    extraPrice: won,
    minNights: z.number().int().min(1, '1박부터 정할 수 있어요.').max(30),
    maxNights: z.number().int().min(1).max(60),
    rates: weekRates,
    active: z.boolean(),
  })
  .refine((room) => room.maxPeople >= room.basePeople, { path: ['maxPeople'], error: '최대 인원은 기준 인원보다 적을 수 없어요.' })
  .refine((room) => room.maxNights >= room.minNights, { path: ['maxNights'], error: '최대 숙박일은 최소 숙박일보다 짧을 수 없어요.' })

/** 예약할 때 더 묻는 것. 업종마다 다르므로 코드가 아니라 표에 둔다. */
export const questionSchema = z
  .object({
    label: text(40, '질문'),
    kind: z.enum(['choice', 'text']),
    options: z.array(text(30, '고를 것')).max(10),
    required: z.boolean(),
  })
  .refine((value) => value.kind === 'text' || value.options.length > 1, {
    path: ['options'],
    error: '고를 것을 둘 넘게 적어 주세요.',
  })
export const questionsSchema = z.array(questionSchema.and(z.object({ id: z.string().max(60).nullable() }))).max(8)

export const BOOKING_STATUS = { requested: '신청', confirmed: '확정', cancelled: '취소', done: '이용 완료' } as const
export const bookingStatus = z.enum(['requested', 'confirmed', 'cancelled', 'done'])

export const phoneSchema = z
  .string()
  .transform(formatPhone)
  .refine(isPhone, '전화번호를 확인해 주세요.')

export const bookingSchema = z.object({
  roomId: z.string().min(1).max(60),
  start: day,
  end: day,
  people: z.number().int(),
  name: text(20, '이름'),
  phone: phoneSchema,
  memo: optional(300),
  answers: z.record(z.string().max(60), z.string().trim().max(200)),
  /** 손님이 본 값. 그 사이 값이 바뀌었으면 신청을 받지 않고 다시 보여 준다. */
  total: z.number().int(),
  agreed: z.literal(true, '개인정보 수집과 이용에 동의해 주세요.'),
})
/** 관리자가 바꿀 수 있는 상태. 첫 번째가 다음에 할 일이다. */
export const STATUS_MOVES: Record<keyof typeof BOOKING_STATUS, (keyof typeof BOOKING_STATUS)[]> = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['done', 'cancelled'],
  done: ['confirmed'],
  cancelled: ['requested'],
}
