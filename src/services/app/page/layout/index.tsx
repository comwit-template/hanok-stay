import { connection } from 'next/server'
import { AppLayoutClient } from './client'

/** 손님 로그인은 없다. 예약은 예약번호와 전화번호로 찾는다. */
export async function AppLayout({ children }: { children: React.ReactNode }) {
  // 견본도 요청 때 그린다. 빌드 때 그리면 본문이 빈 HTML 과 지난 날짜의 공지가 굳는다.
  await connection()
  return <AppLayoutClient>{children}</AppLayoutClient>
}
