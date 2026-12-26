'use client'

import { shortWon, type Room, type Stay } from '@/lib/stay'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'

const COUNTS = ['', '한', '두', '세', '네', '다섯', '여섯']

/**
 * 넓은 화면은 닫힌 창호지 문 위에, 휴대폰은 하늘 위에 글을 둔다.
 * 아래의 밤 줄과 공지(휴대폰은 하단 탭까지)를 뺀 높이만 써서 열네 밤의 값이 첫 화면에 다 보인다.
 */
export function Hero({ stay, rooms }: { stay: Stay; rooms: Room[] }) {
  const { title, image, mobileImage } = stay.hero
  const from = Math.min(...rooms.map((room) => room.fromPrice))
  return (
    <section className="relative h-[max(15rem,min(74svh,38rem,calc(100svh-18.75rem)))] overflow-hidden bg-[#14264a] lg:h-[max(21rem,min(70svh,44rem,calc(100svh-15.25rem)))]">
      <picture>
        <source media="(min-width: 1024px)" srcSet={image.url} width={image.width} height={image.height} />
        <img
          src={mobileImage.url}
          width={mobileImage.width}
          height={mobileImage.height}
          alt={`${stay.name}의 저녁 마당`}
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover object-[50%_8%] md:object-[50%_50%] lg:object-[50%_18%]"
        />
      </picture>
      {/* 하늘 위 메뉴가 읽히게 위쪽만 살짝 누른다. 창호지 문은 그대로 밝게 둔다. */}
      <div aria-hidden="true" className="absolute top-0 right-0 hidden h-36 w-[64%] bg-[linear-gradient(to_bottom,rgb(22_32_52/.62),transparent)] lg:block" />
      <div className={cn(container, 'relative flex h-full flex-col justify-start pt-[clamp(4.25rem,10.5svh,5.5rem)] text-white lg:justify-center lg:pt-0 lg:text-foreground')}>
        <h1 className="font-serif text-[2.125rem] leading-[1.4] font-light whitespace-pre-line [text-shadow:0_1px_18px_rgb(30_50_90/.35)] lg:text-[clamp(2.5rem,3.6vw,3.5rem)] lg:[text-shadow:none]">
          {title}
        </h1>
        {rooms.length ? (
          <p className="mt-3 text-label [text-shadow:0_1px_12px_rgb(30_50_90/.5)] lg:mt-6 lg:text-body lg:text-soft-foreground lg:[text-shadow:none]">
            한옥 {COUNTS[rooms.length] ?? rooms.length} 채 · 하룻밤 {shortWon(from)} 원부터
          </p>
        ) : null}
      </div>
    </section>
  )
}
