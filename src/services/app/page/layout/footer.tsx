'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BrandMark } from '@/lib/components/brand-mark'
import { sampleSite } from '@/lib/site-mode'
import type { Stay } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'

export function Footer({ stay }: { stay: Stay }) {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  const { contact, location } = stay
  const facts = [
    contact.owner && `대표 ${contact.owner}`,
    contact.businessNumber && `사업자등록번호 ${contact.businessNumber}`,
    contact.lodgingNumber && `숙박업 신고번호 ${contact.lodgingNumber}`,
  ].filter(Boolean)
  return (
    <footer className="mt-auto bg-stone text-stone-ink">
      <div className={cn(container, 'grid gap-8 py-12 md:grid-cols-[1fr_auto] md:py-16', pathname.startsWith('/rooms/') && 'pb-32 lg:pb-16')}>
        <div>
          <p className="flex items-center gap-3">
            <BrandMark size={30} />
            <span className="font-serif text-[1.375rem] font-light">{stay.name}</span>
          </p>
          <address className="mt-6 space-y-1.5 text-label text-stone-muted not-italic">
            <p>{location.address}</p>
            <p>
              <a href={`tel:${contact.phone}`} className="text-stone-ink tabular-nums underline-offset-4 hover:underline">{contact.phone}</a>
              {contact.hours ? <span className="ml-3">{contact.hours}</span> : null}
            </p>
            {contact.email ? <p>{contact.email}</p> : null}
            {facts.length ? <p>{facts.join(' · ')}</p> : null}
          </address>
        </div>
        <nav aria-label="아래 메뉴" className="flex flex-wrap content-start gap-x-6 text-label">
          {[['/rooms', '객실'], ['/around', '둘레'], ['/location', '오시는 길'], ['/booking', '예약 확인']].map(([href, label]) => (
            <Link key={href} href={href} className="flex min-h-11 items-center underline-offset-4 hover:underline">{label}</Link>
          ))}
        </nav>
        {sampleSite ? <p className="text-body-sm text-stone-muted md:col-span-2">견본 사이트예요. 숙소와 연락처, 예약 현황은 가상이고 사진은 AI로 만들었어요.</p> : null}
      </div>
    </footer>
  )
}
