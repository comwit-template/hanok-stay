import brand from '@/lib/brand.json'
import type { ImageAsset } from '@/lib/image'
import type { QuestionInput, RoomInput, Stay } from '@/lib/stay'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. */
const wide = (name: string): ImageAsset => ({ url: `/stay/${name}.webp`, width: 1536, height: 1024, thumb: `/stay/${name}-s.webp` })
const tall = (name: string): ImageAsset => ({ ...wide(name), width: 1024, height: 1536 })

export const stay: Stay = {
  name: brand.name,
  hero: { title: '달이 먼저 와\n기다리는 집', image: wide('hero'), mobileImage: tall('hero-tall') },
  notice: { on: true, text: '밤 9시 넘어 오시면 열쇠 번호를 문자로 드려요', from: '', until: '' },
  day: {
    title: '하룻밤이 지나는 순서',
    scenes: [
      { time: '오후 3시', text: '대문이 열려요', image: tall('gate') },
      { time: '해 지기 전', text: '마루에서 차 한 잔', image: tall('tea') },
      { time: '밤', text: '문을 열면 달빛이 들어요', image: tall('ondal-night') },
      { time: '아침 8시 반', text: '소반이 방 앞에 놓여요', image: wide('breakfast') },
    ],
  },
  yard: {
    title: '마당은 날마다 달라요',
    scenes: [
      { name: '달 뜬 밤', image: wide('madang-night') },
      { name: '안개 낀 아침', image: wide('madang-morning') },
      { name: '비 오는 날', image: wide('umbrella') },
      { name: '눈 온 저녁', image: wide('snow') },
    ],
  },
  hours: { checkIn: '15:00', checkOut: '11:00' },
  bookableMonths: 4,
  house: [
    { title: '들어오고 나가는 시간', text: '들어오는 시간은 오후 3시, 나가는 시간은 오전 11시예요. 짐은 오후 1시부터 맡아 드려요.' },
    { title: '아침상', text: '죽과 반찬 세 가지로 차린 소반을 방 앞에 놓아 드려요. 못 드시는 것이 있으면 예약할 때 적어 주세요.' },
    { title: '조용한 시간', text: '밤 10시부터는 마당에서 목소리를 낮춰 주세요. 나무와 종이로 지은 집이라 소리가 잘 들려요.' },
    { title: '불', text: '향초와 모닥불은 쓸 수 없어요. 담배는 대문 밖에서 부탁드려요.' },
    { title: '함께 오는 동물', text: '창호지와 마루가 상하기 쉬워 반려동물은 함께 묵을 수 없어요.' },
  ],
  // 공정거래위원회 고시 제2025-14호 소비자분쟁해결기준 별표 2 「숙박업」. 표에 없는 성수기 이틀 전은 '1일 전까지'에 든다.
  refund: {
    peaks: [{ from: '07-15', until: '08-24' }, { from: '12-20', until: '02-20' }],
    rows: [
      { days: 10, offWeekday: 0, offWeekend: 0, peakWeekday: 0, peakWeekend: 0 },
      { days: 7, offWeekday: 0, offWeekend: 0, peakWeekday: 10, peakWeekend: 20 },
      { days: 5, offWeekday: 0, offWeekend: 0, peakWeekday: 30, peakWeekend: 40 },
      { days: 3, offWeekday: 0, offWeekend: 0, peakWeekday: 50, peakWeekend: 60 },
      { days: 2, offWeekday: 0, offWeekend: 0, peakWeekday: 80, peakWeekend: 90 },
      { days: 1, offWeekday: 10, offWeekend: 20, peakWeekday: 80, peakWeekend: 90 },
      { days: 0, offWeekday: 20, offWeekend: 30, peakWeekday: 80, peakWeekend: 90 },
    ],
    notes: [
      '성수기 예약은 확정하고 24시간 안에 취소하면 모두 돌려드려요. 들어오는 날 0시부터는 위 표를 따라요.',
      '기상 특보나 도로 통제로 오실 수 없어 묵는 날 취소하면 모두 돌려드려요. 출발한 곳에서 오는 길이 막힌 때도 같아요.',
      '연락 없이 오지 않으시면 당일 취소로 봐요.',
      '숙소 사정으로 취소하면 받은 돈을 모두 돌려드리고, 그때 빼는 비율만큼 더 배상해요. 성수기에 이틀 전부터 취소하면 입으신 손해를 배상해요.',
      '공정거래위원회 소비자분쟁해결기준(고시 제2025-14호)의 숙박업 기준이에요.',
    ],
  },
  around: {
    title: '걸어서 만나는 동네',
    places: [
      { name: '솔숲길', distance: '걸어서 5분', text: '안개가 걷히기 전, 아침 일곱 시쯤이 가장 좋아요.', image: wide('pine-path'), x: 19, y: 20 },
      { name: '새벽 저수지', distance: '걸어서 20분', text: '둑길 끝 나무 다리에서 지는 달을 볼 수 있어요.', image: wide('lake'), x: 80, y: 17 },
      { name: '돌담 찻집', distance: '걸어서 8분', text: '창가 자리가 둘뿐이에요. 비 오는 날 더 어울려요.', image: wide('teahouse'), x: 7, y: 50 },
      { name: '골목 책방', distance: '걸어서 9분', text: '머무는 동안 읽을 책을 한 권 빌려 와도 돼요.', image: wide('bookshop'), x: 13, y: 62 },
      { name: '오일장', distance: '걸어서 15분', text: '끝자리 4일과 9일에 서요. 감과 밤, 버섯이 좋아요.', image: wide('market'), x: 38, y: 88 },
      { name: '두부집', distance: '걸어서 13분', text: '아침에 만든 두부로 끓인 찌개 한 가지만 해요.', image: wide('tofu'), x: 23, y: 55 },
    ],
  },
  location: {
    address: '경북 경주시 처마길 00',
    map: wide('map'),
    mapUrl: '',
    x: 50,
    y: 47,
    guides: [
      { title: '차로 올 때', text: '큰길에서 처마길로 들어와 150미터쯤 올라오면 왼쪽에 나무 대문이 보여요. 대문 옆 공터에 다섯 대까지 세울 수 있어요.' },
      { title: '기차로 올 때', text: '역에서 택시로 10분쯤 걸려요. 도착 시각을 알려 주시면 역 앞에서 기다릴 택시를 불러 드려요.' },
      { title: '밤에 도착할 때', text: '대문의 등을 켜 두고 기다려요. 밤 9시가 넘으면 열쇠 상자 번호를 문자로 보내 드려요.' },
    ],
  },
  bank: { bank: '○○은행', account: '000-000-000000', holder: brand.name },
  contact: {
    phone: '010-0000-0000',
    hours: '오전 10시 – 오후 8시',
    email: '',
    owner: '홍길동',
    businessNumber: '000-00-00000',
    lodgingNumber: '',
  },
}

const week = (weekdays: number, friday: number, saturday: number): RoomInput['rates'] =>
  [weekdays, weekdays, weekdays, weekdays, weekdays, friday, saturday].map((price, day) => ({ day: String(day), open: true, price }))

/** 객실. slug 는 주소(/rooms/ondal)에 쓴다. */
export const rooms: (RoomInput & { slug: string })[] = [
  {
    slug: 'ondal',
    name: '온달',
    tagline: '마당을 마주 보는 가장 큰 채',
    size: '16평',
    photos: [wide('ondal-living'), wide('ondal-out'), wide('ondal-bed'), wide('ondal-bath'), wide('ondal-kitchen'), tall('ondal-night')],
    beds: [
      { name: '낮은 침대 둘', note: '둘이 나란히' },
      { name: '요와 이불 두 채', note: '다섯 분부터 깔아 드려요' },
    ],
    facilities: ['나무 욕조', '작은 부엌', '여섯 명 앉는 긴 상', '바닥 난방', '냉난방기', '무선 인터넷', '드립 커피와 찻잎', '수건과 목욕 가운'],
    notes: ['두 밤부터 묵을 수 있어요.', '문지방이 있어 유아차는 대청에 두어요.'],
    basePeople: 4,
    maxPeople: 6,
    extraPrice: 30000,
    minNights: 2,
    maxNights: 7,
    rates: week(380000, 440000, 520000),
    active: true,
  },
  {
    slug: 'bandal',
    name: '반달',
    tagline: '소나무가 창에 드는 채',
    size: '9평',
    photos: [wide('bandal-bed'), wide('bandal-window'), wide('bandal-out'), tall('bandal-desk'), wide('bandal-bath')],
    beds: [
      { name: '낮은 침대 하나', note: '둘이 넉넉히' },
      { name: '요와 이불 두 채', note: '세 분부터 깔아 드려요' },
    ],
    facilities: ['누워서 쓰는 욕조', '넓은 창턱', '책상과 종이등', '바닥 난방', '냉난방기', '무선 인터넷', '드립 커피와 찻잎', '수건과 목욕 가운'],
    notes: ['방 안에서는 불을 쓰는 조리를 할 수 없어요.'],
    basePeople: 2,
    maxPeople: 4,
    extraPrice: 30000,
    minNights: 1,
    maxNights: 7,
    rates: week(240000, 280000, 330000),
    active: true,
  },
  {
    slug: 'choseung',
    name: '초승',
    tagline: '담장 곁에 따로 앉은 작은 채',
    size: '6평',
    photos: [wide('choseung-bed'), wide('choseung-garden'), wide('choseung-out'), tall('choseung-jar'), wide('choseung-bath')],
    beds: [{ name: '낮은 침대 하나', note: '둘이 넉넉히' }],
    facilities: ['작은 나무 욕조', '혼자 쓰는 뒤뜰', '바닥 난방', '냉난방기', '무선 인터넷', '드립 커피와 찻잎', '수건과 목욕 가운'],
    notes: ['천장이 낮아 키가 크면 문에서 고개를 숙여야 해요.', '방 안에서는 불을 쓰는 조리를 할 수 없어요.'],
    basePeople: 2,
    maxPeople: 2,
    extraPrice: 0,
    minNights: 1,
    maxNights: 7,
    rates: week(170000, 200000, 240000),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'arrival', label: '언제쯤 도착하세요?', kind: 'choice', options: ['오후 3–5시', '오후 5–7시', '오후 7–9시', '9시 넘어서'], required: true },
  { id: 'breakfast', label: '아침상을 준비할까요?', kind: 'choice', options: ['네, 차려 주세요', '괜찮아요'], required: true },
]
