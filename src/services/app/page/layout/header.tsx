'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { PhoneIcon } from '@comwit/ui/icons'
import { BrandMark } from '@/lib/components/brand-mark'
import { Button } from '@/lib/components/ui/button'
import { focusRing } from '@/lib/interaction'
import type { Stay } from '@/lib/stay'
import { cn } from '@/lib/utils'

const menu = [
  { href: '/rooms', label: '객실' },
  { href: '/around', label: '둘레' },
  { href: '/location', label: '오시는 길' },
  { href: '/booking', label: '예약 확인' },
]

const onScroll = (update: () => void) => {
  addEventListener('scroll', update, { passive: true })
  return () => removeEventListener('scroll', update)
}

export function Header({ stay }: { stay: Stay }) {
  const pathname = usePathname()
  const scrolled = useSyncExternalStore(onScroll, () => scrollY > 24, () => false)
  // 홈에서는 첫 사진 위에 얹는다. 넓은 화면의 왼쪽은 밝은 창호지라 로고는 먹색, 메뉴는 흰색이다.
  const onPhoto = pathname === '/' && !scrolled
  return (
    <header
      className={cn(
        'top-0 z-sticky transition-colors duration-base',
        pathname === '/' ? 'fixed inset-x-0' : 'sticky',
        onPhoto ? 'text-white' : 'border-b border-border bg-background',
      )}
    >
      <div className="mx-auto flex h-15 max-w-[1280px] items-center gap-1 px-5 sm:h-18 sm:px-8">
        <Link href="/" className={cn('mr-auto flex min-h-11 items-center gap-2.5', onPhoto && 'lg:text-foreground', focusRing)}>
          <BrandMark size={26} />
          <span className="font-serif text-[1.25rem] leading-none font-normal whitespace-nowrap">{stay.name}</span>
        </Link>
        <nav aria-label="주요 메뉴" className="hidden md:block">
          <ul className="flex">
            {menu.map(({ href, label }) => {
              const current = pathname === href || pathname.startsWith(`${href}/`)
              return (
                <li key={href}>
                  <Link href={href} aria-current={current ? 'page' : undefined} className={cn('flex h-11 items-center px-4 text-label font-medium underline-offset-8 hover:underline', current && 'underline', focusRing)}>
                    {label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        <Button asChild className="ml-3 hidden h-11 px-5 md:inline-flex">
          <Link href="/reserve">빈 방 찾기</Link>
        </Button>
        <Button asChild variant="plain" size="none" className="-mr-2 grid size-11 place-items-center md:hidden">
          <a href={`tel:${stay.contact.phone}`} aria-label="전화하기">
            <PhoneIcon className="size-5" />
          </a>
        </Button>
      </div>
    </header>
  )
}
