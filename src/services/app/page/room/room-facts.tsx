'use client'

import { clockLabel, won, type Room, type Stay } from '@/lib/stay'
import { pageTitle, RefundTable } from '@/services/app/_components'

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3 border-t border-border py-7 sm:grid-cols-[8rem_1fr] sm:gap-6 sm:py-8">
      <h2 className="font-serif text-title-md font-normal">{title}</h2>
      <div className="text-body text-soft-foreground">{children}</div>
    </section>
  )
}

export function RoomFacts({ room, stay }: { room: Room; stay: Stay }) {
  return (
    <>
      <h1 className={pageTitle}>{room.name}</h1>
      <p className="mt-2 text-title-md font-normal text-soft-foreground">{room.tagline}</p>
      <dl className="mt-7 mb-8 grid grid-cols-3 gap-4 sm:max-w-md">
        {[
          ['기준', `${room.basePeople}명`],
          ['최대', `${room.maxPeople}명`],
          ['크기', room.size],
        ].map(([name, value]) => (
          <div key={name}>
            <dt className="text-caption text-muted-foreground">{name}</dt>
            <dd className="mt-1 font-serif text-[1.5rem] font-light">{value}</dd>
          </div>
        ))}
      </dl>
      <Part title="침구">
        <ul className="space-y-1.5">
          {room.beds.map((bed) => (
            <li key={bed.name}><span className="text-foreground">{bed.name}</span>{bed.note ? <span className="ml-3 text-label text-muted-foreground">{bed.note}</span> : null}</li>
          ))}
        </ul>
        {room.extraPrice ? <p className="mt-3 text-label">기준 {room.basePeople}명 초과 시 1인당 1박에 {won(room.extraPrice)}을 추가합니다.</p> : null}
      </Part>
      {room.facilities.length ? (
        <Part title="시설">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2">
            {room.facilities.map((name) => <li key={name}>{name}</li>)}
          </ul>
        </Part>
      ) : null}
      <Part title="이용 안내">
        <ul className="space-y-2.5">
          <li>체크인은 {clockLabel(stay.hours.checkIn)}부터, 체크아웃은 {clockLabel(stay.hours.checkOut)}까지입니다.</li>
          <li>최소 {room.minNights}박부터 최대 {room.maxNights}박까지 예약할 수 있습니다.</li>
          {room.notes.map((note) => <li key={note}>{note}</li>)}
          {stay.house.map((guide) => <li key={guide.title}>{guide.text}</li>)}
        </ul>
      </Part>
      <Part title="취소와 환불"><RefundTable refund={stay.refund} /></Part>
    </>
  )
}
