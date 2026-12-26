'use client'

import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, pageTitle } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { useStay } from '@/services/app/state/stay'
import { BookingCard } from './booking-card'
import { FindForm } from './find-form'
import { RecentList } from './recent-list'

export default function BookingPage() {
  const stay = useStay((state) => ({ view: state.view.suspend() }))
  const booking = useBooking((state) => ({ shown: state.shown }))
  if (!stay.view.data) return null
  if (booking.shown) return <BookingCard booking={booking.shown} stay={stay.view.data.stay} room={stay.view.data.rooms.find(({ id }) => id === booking.shown!.roomId)} />
  return (
    <div className={cn(container, 'grid gap-12 pt-8 pb-20 sm:pt-14 sm:pb-28 lg:grid-cols-[26rem_1fr] lg:gap-20')}>
      <div>
        <h1 className={pageTitle}>예약 확인</h1>
        <p className="mt-2 text-body text-soft-foreground">{sampleSite ? '이 브라우저에 저장한 내역만 조회할 수 있습니다. 실제 예약 내역은 없습니다.' : '예약번호와 신청 시 입력한 전화번호를 입력해 주세요.'}</p>
        <FindForm />
      </div>
      <RecentList />
    </div>
  )
}
