'use client'

import { useStay } from '@/services/app/state/stay'
import { Footer } from './footer'
import { Header } from './header'
import { TabBar } from './tab-bar'

export function AppLayoutClient({ children }: { children: React.ReactNode }) {
  const stay = useStay((state) => ({ view: state.view.suspend() }))
  // 실제 모드로 바꿨는데 견본을 옮기지 않은 경우뿐이다. open-stay 스킬의 순서를 지키면 나오지 않는다.
  if (!stay.view.data)
    return (
      <main className="grid min-h-dvh place-items-center px-6 text-center">
        <h1 className="font-serif text-title-lg">아직 숙소 정보를 넣지 않았어요.</h1>
      </main>
    )
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only z-toast bg-primary px-5 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        본문으로 바로 가기
      </a>
      <Header stay={stay.view.data.stay} />
      <main id="main" className="flex-1">{children}</main>
      <Footer stay={stay.view.data.stay} />
      <TabBar />
    </div>
  )
}
