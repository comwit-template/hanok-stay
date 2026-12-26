import brand from '@/lib/brand.json'
import type { ImageAsset } from '@/lib/image'
import type { QuestionInput, RoomInput, Stay } from '@/lib/stay'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. */
const wide = (name: string): ImageAsset => ({ url: `/stay/${name}.webp`, width: 1536, height: 1024, thumb: `/stay/${name}-s.webp` })
const tall = (name: string): ImageAsset => ({ ...wide(name), width: 1024, height: 1536 })

export const stay: Stay = {
  name: brand.name,
  hero: { title: '달이 먼저 와\n기다리는 집', image: wide('hero'), mobileImage: tall('hero-tall') },
  notice: { on: true, text: '밤 9시 이후 도착 시 열쇠 상자 번호를 문자로 안내합니다.', from: '', until: '' },
  day: {
    title: '한옥에서의 하루',
    scenes: [
      { time: '오후 3시', text: '체크인 · 짐은 오후 1시부터 보관', image: tall('gate') },
      { time: '해 지기 전', text: '마루에서 차 한 잔', image: tall('tea') },
      { time: '밤 10시부터', text: '마당에서는 작은 목소리로', image: tall('ondal-night') },
      { time: '오전 8시 30분', text: '신청하신 아침상은 객실 문 앞에', image: wide('breakfast') },
    ],
  },
  yard: {
    title: '날씨에 따라 달라지는 마당',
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
    { title: '짐 보관', text: '짐은 오후 1시부터 맡기실 수 있습니다.' },
    { title: '아침상', text: '아침상을 신청하시면 오전 8시 30분에 죽과 반찬 세 가지를 객실 문 앞에 놓아 드립니다. 드시지 못하는 음식은 예약 시 알려 주세요.' },
    { title: '조용한 시간', text: '나무와 창호지를 통해 소리가 잘 들립니다. 밤 10시부터는 마당에서 목소리를 낮춰 주세요.' },
    { title: '화기와 흡연', text: '향초와 모닥불은 사용할 수 없습니다. 흡연은 대문 밖에서만 가능합니다.' },
    { title: '반려동물', text: '창호지와 마루 보호를 위해 반려동물은 동반하실 수 없습니다.' },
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
      '성수기에는 예약 확정 후 24시간 이내에 취소하면 전액 환불합니다. 단, 체크인 당일 0시부터는 위 표를 적용합니다.',
      '기상 특보나 도로 통제로 방문할 수 없어 숙박 당일 취소하면 전액 환불합니다. 출발지에서 숙소까지 오는 길이 막힌 경우도 포함합니다.',
      '연락 없이 방문하지 않으시면 당일 취소 기준을 적용합니다.',
      '숙소 사정으로 취소할 경우 전액 환불하고 해당 시점의 취소 수수료만큼 추가로 배상합니다. 성수기에 체크인 이틀 전부터 숙소 사정으로 취소할 경우에는 입으신 손해를 배상합니다.',
      '공정거래위원회 소비자분쟁해결기준(고시 제2025-14호)의 숙박업 기준을 따릅니다.',
    ],
  },
  around: {
    title: '걸어서 만나는 동네',
    places: [
      { name: '솔숲길', distance: '걸어서 5분', text: '아침 7시쯤 안개가 걷히기 전 산책하기 좋은 길입니다.', image: wide('pine-path'), x: 19, y: 20 },
      { name: '새벽 저수지', distance: '걸어서 20분', text: '둑길 끝 나무다리에서 지는 달을 볼 수 있습니다.', image: wide('lake'), x: 80, y: 17 },
      { name: '돌담 찻집', distance: '걸어서 8분', text: '창가에 두 자리가 있습니다.', image: wide('teahouse'), x: 7, y: 50 },
      { name: '골목 책방', distance: '걸어서 9분', text: '숙박 중 책 한 권을 빌릴 수 있습니다.', image: wide('bookshop'), x: 13, y: 62 },
      { name: '오일장', distance: '걸어서 15분', text: '날짜가 4나 9로 끝나는 날에 장이 섭니다. 감과 밤, 버섯을 팝니다.', image: wide('market'), x: 38, y: 88 },
      { name: '두부집', distance: '걸어서 13분', text: '아침에 만든 두부로 끓인 찌개 한 가지만 팝니다.', image: wide('tofu'), x: 23, y: 55 },
    ],
  },
  location: {
    address: '경북 경주시 처마길 00',
    map: wide('map'),
    mapUrl: '',
    x: 50,
    y: 47,
    guides: [
      { title: '차로 올 때', text: '큰길에서 처마길로 들어와 약 150m 올라오면 왼쪽에 나무 대문이 보입니다. 대문 옆 공터에 최대 5대까지 주차할 수 있습니다.' },
      { title: '기차로 올 때', text: '역에서 택시로 약 10분 거리입니다. 도착 시각을 알려 주시면 시간에 맞춰 역 앞으로 택시를 불러 드립니다.' },
      { title: '밤에 도착할 때', text: '대문에 불을 켜 둡니다. 밤 9시가 지나면 열쇠 상자 번호를 문자로 보내 드립니다.' },
    ],
  },
  bank: { bank: '○○은행', account: '000-000-000000', holder: brand.name },
  contact: {
    phone: '010-0000-0000',
    hours: '오전 10시 – 오후 8시',
    email: '',
    owner: '',
    businessNumber: '',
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
      { name: '낮은 침대 2개', note: '나란히 배치' },
      { name: '요와 이불 2세트', note: '5인 이상 이용 시 준비' },
    ],
    facilities: ['나무 욕조', '작은 부엌', '6인용 긴 상', '바닥 난방', '냉난방기', '무선 인터넷', '드립 커피와 찻잎', '수건과 목욕 가운'],
    notes: ['문지방이 있어 유아차는 대청에 두고 이용해 주세요.'],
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
      { name: '낮은 침대 1개', note: '2인용' },
      { name: '요와 이불 2세트', note: '3인 이상 이용 시 준비' },
    ],
    facilities: ['누워서 쓰는 욕조', '넓은 창턱', '책상과 종이등', '바닥 난방', '냉난방기', '무선 인터넷', '드립 커피와 찻잎', '수건과 목욕 가운'],
    notes: ['객실에서는 불을 사용하는 조리를 할 수 없습니다.'],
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
    beds: [{ name: '낮은 침대 1개', note: '2인용' }],
    facilities: ['작은 나무 욕조', '혼자 쓰는 뒤뜰', '바닥 난방', '냉난방기', '무선 인터넷', '드립 커피와 찻잎', '수건과 목욕 가운'],
    notes: ['천장이 낮습니다. 출입할 때 머리를 조심해 주세요.', '객실에서는 불을 사용하는 조리를 할 수 없습니다.'],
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
  { id: 'arrival', label: '언제쯤 도착하세요?', kind: 'choice', options: ['오후 3–5시', '오후 5–7시', '오후 7–9시', '밤 9시 이후'], required: true },
  { id: 'breakfast', label: '아침상을 준비할까요?', kind: 'choice', options: ['네, 차려 주세요', '괜찮아요'], required: true },
]
