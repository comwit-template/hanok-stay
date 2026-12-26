'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarDaysIcon, CompassIcon, HouseIcon, LayoutGridIcon, SearchIcon } from '@comwit/ui/icons'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/', label: '홈', icon: HouseIcon },
  { href: '/rooms', label: '객실', icon: LayoutGridIcon },
  { href: '/reserve', label: '빈 객실 찾기', icon: CalendarDaysIcon },
  { href: '/around', label: '주변 안내', icon: CompassIcon },
  { href: '/booking', label: '예약 확인', icon: SearchIcon },
]
/** 예약하는 중이거나 객실을 고르는 화면은 아래에 그 화면의 단추를 둔다. */
const hasOwnBar = (pathname: string) => pathname === '/reserve' || pathname.startsWith('/rooms/')

export function TabBar() {
  const pathname = usePathname()
  if (hasOwnBar(pathname)) return null
  return (
    <>
      <div aria-hidden="true" className="h-[calc(3.75rem+env(safe-area-inset-bottom))] bg-stone md:hidden" />
      <nav aria-label="바로가기" className="fixed inset-x-0 bottom-0 z-appbar border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="grid grid-cols-5">
          {tabs.map(({ href, label, icon: Icon }) => {
            const current = pathname === href
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={current ? 'page' : undefined}
                  className={cn('flex h-15 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium', href === '/reserve' ? 'bg-primary text-primary-foreground' : current ? 'text-primary' : 'text-muted-foreground')}
                >
                  <Icon className="size-[1.375rem]" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
