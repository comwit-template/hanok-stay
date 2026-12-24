import { sampleData } from '@/lib/sample-stay'

/** 예약 규칙 테스트가 쓰는 객실. 견본 객실을 우리 숙소로 바꿔도 규칙 테스트는 그대로 돈다. */
const [base] = sampleData.rooms
const room = (slug: string, name: string, people: [base: number, max: number], minNights: number, price: number): typeof base => ({
  ...base,
  slug,
  name,
  basePeople: people[0],
  maxPeople: people[1],
  extraPrice: 30000,
  minNights,
  maxNights: 7,
  rates: [...'0123456'].map((day) => ({ day, open: true, price })),
})
export const stayFixture: typeof sampleData = {
  stay: { ...sampleData.stay, bookableMonths: 4 },
  rooms: [room('ondal', '온달', [4, 6], 2, 380000), room('bandal', '반달', [2, 4], 1, 240000), room('choseung', '초승', [2, 2], 1, 170000)],
  questions: [
    { id: 'arrival', label: '언제쯤 도착하세요?', kind: 'choice', options: ['오후 3–5시', '오후 5–7시'], required: true },
    { id: 'breakfast', label: '아침상을 준비할까요?', kind: 'choice', options: ['네', '괜찮아요'], required: true },
  ],
}
