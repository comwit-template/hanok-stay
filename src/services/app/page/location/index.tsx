'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckIcon, CopyIcon, ExternalLinkIcon, PhoneIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { toast } from '@/lib/components/ui/toast'
import { cn } from '@/lib/utils'
import { container, pageTitle, VillageMap } from '@/services/app/_components'
import { useStay } from '@/services/app/state/stay'

export default function Location() {
  const stay = useStay((state) => ({ view: state.view.suspend() }))
  if (!stay.view.data) return null
  const { location, contact, name } = stay.view.data.stay
  return (
    <div className={cn(container, 'pt-8 pb-20 sm:pt-14 sm:pb-28')}>
      <h1 className={pageTitle}>오시는 길</h1>
      <div className="mt-8 grid gap-8 sm:mt-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
        <VillageMap image={location.map} house={location} name={name} sizes="(min-width: 1024px) 60vw, 100vw" className="-mx-5 self-start sm:mx-0" />
        <div>
          <address className="not-italic">
            <p className="font-serif text-title-lg font-normal text-pretty">{location.address}</p>
            <p className="mt-4 flex flex-wrap gap-2">
              <CopyButton text={location.address} />
              {location.mapUrl ? (
                <Button asChild variant="outline" className="h-12 bg-card px-5">
                  <Link href={location.mapUrl} prefetch={false} target="_blank" rel="noreferrer"><ExternalLinkIcon /> 지도에서 열기</Link>
                </Button>
              ) : null}
              <Button asChild variant="outline" className="h-12 bg-card px-5">
                <a href={`tel:${contact.phone}`}><PhoneIcon /> {contact.phone}</a>
              </Button>
            </p>
          </address>
          <dl className="mt-10 divide-y divide-border border-y border-border">
            {location.guides.map((guide) => (
              <div key={guide.title} className="py-5">
                <dt className="text-title-md">{guide.title}</dt>
                <dd className="mt-2 text-body text-pretty text-soft-foreground">{guide.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      type="button"
      className="h-12 px-5"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => toast.error('복사하지 못했어요. 주소를 길게 눌러 주세요.'),
        )
      }
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      {copied ? '복사했어요' : '주소 복사'}
    </Button>
  )
}
