import { addDays, type Day } from './day'

const RAD = Math.PI / 180

/**
 * 그날 밤 9시(한국 시간) 달의 이각. 0 그믐, 90 상현, 180 보름, 270 하현.
 * Meeus 『Astronomical Algorithms』 48장의 줄인 식이라 하루보다 훨씬 작은 오차로 맞는다.
 */
export function moonAngle(day: Day): number {
  const julian = Date.parse(`${day}T12:00:00Z`) / 86_400_000 + 2440587.5
  const t = (julian - 2451545) / 36525
  const d = 297.8501921 + 445267.1114034 * t
  const m = 357.5291092 + 35999.0502909 * t
  const n = 134.9633964 + 477198.8675055 * t
  const sin = (degrees: number) => Math.sin(degrees * RAD)
  const angle =
    d + 6.289 * sin(n) - 2.1 * sin(m) + 1.274 * sin(2 * d - n) + 0.658 * sin(2 * d) + 0.214 * sin(2 * n) + 0.11 * sin(d)
  return ((angle % 360) + 360) % 360
}

/** 달력에 이름을 붙이는 밤. 앞뒤 밤보다 그 모양에 더 가까운 하룻밤만 이름을 갖는다. */
export function moonName(day: Day): '보름' | '그믐' | null {
  const target = Math.abs(moonAngle(day) - 180) < 90 ? 180 : 0
  const away = (other: Day) => Math.abs(((moonAngle(other) - target + 540) % 360) - 180)
  const nearest = away(day) < away(addDays(day, -1)) && away(day) <= away(addDays(day, 1))
  if (!nearest) return null
  return target ? '보름' : '그믐'
}

/** 화면에 읽어 주는 달 모양 */
export function moonLabel(day: Day): string {
  const name = moonName(day)
  if (name) return `${name}달`
  const angle = moonAngle(day)
  if (angle < 75) return '초승달'
  if (angle < 105) return '상현달'
  if (angle < 255) return angle < 180 ? '차오르는 달' : '기우는 달'
  return angle < 285 ? '하현달' : '그믐달'
}
