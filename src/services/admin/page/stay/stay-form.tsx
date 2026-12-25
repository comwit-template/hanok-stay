'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import { Switch } from '@/lib/components/ui/switch'
import { TextField } from '@/lib/components/ui/text-field'
import { TimePicker } from '@/lib/components/ui/time-picker'
import { questionsSchema, staySchema, type Stay } from '@/lib/stay'
import { AdminSection, DateField, ImageField, NumberInput, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'
import type { EditedQuestion, StayContent } from '@/services/admin/state/stay'
import { MapPicker } from './map-picker'
import { RefundRows } from './refund-rows'

/** 어느 묶음이 잘못됐는지 사람이 읽는 이름으로 알려 준다. */
const PLACES: Record<string, string> = {
  name: '첫 화면', hero: '첫 화면', notice: '공지 한 줄', yard: '마당 사진', day: '하룻밤 순서', hours: '시간', bookableMonths: '예약 받기', house: '이용 안내', refund: '취소와 환불',
  around: '둘레', location: '오시는 길', bank: '입금 계좌', contact: '연락처',
}
const KINDS = { choice: '고르기', text: '적기' } as const

export function StayForm({ initial, busy, onSave }: { initial: StayContent; busy: boolean; onSave(content: StayContent): Promise<void> }) {
  const [stay, setStay] = useState(initial.stay)
  const [questions, setQuestions] = useState<EditedQuestion[]>(initial.questions)
  const [target, setTarget] = useState(0)
  const [error, setError] = useState<string | null>(null)
  /** 묶음 하나의 일부만 바꾼다. */
  const set = <K extends 'hero' | 'notice' | 'refund' | 'yard' | 'day' | 'hours' | 'around' | 'location' | 'bank' | 'contact'>(key: K, change: Partial<Stay[K]>) => {
    setError(null)
    setStay((now) => ({ ...now, [key]: { ...now[key], ...change } }))
  }
  const put = (change: Partial<Stay>) => {
    setError(null)
    setStay((now) => ({ ...now, ...change }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const parsed = staySchema.safeParse({ ...stay, refund: { ...stay.refund, notes: stay.refund.notes.map((note) => note.trim()).filter(Boolean) } })
    if (!parsed.success) {
      const [issue] = parsed.error.issues
      return setError(`${PLACES[String(issue.path[0])] ?? ''}: ${issue.message}`)
    }
    const asked = questionsSchema.safeParse(questions.map((question) => ({ ...question, options: question.kind === 'choice' ? question.options.map((option) => option.trim()).filter(Boolean) : [] })))
    if (!asked.success) return setError(`예약할 때 묻는 것: ${asked.error.issues[0].message}`)
    setError(null)
    await onSave({ stay: parsed.data, questions: asked.data })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <AdminSection title="첫 화면">
        <TextInput label="숙소 이름" value={stay.name} onChange={(name) => put({ name })} />
        <TextInput label="첫 화면 글" multiline value={stay.hero.title} onChange={(title) => set('hero', { title })} helperText="두 줄까지가 보기 좋아요." />
        <div className="flex flex-wrap gap-8">
          <ImageField label="큰 화면 사진 (가로)" image={stay.hero.image} onChange={(image) => image && set('hero', { image })} />
          <ImageField label="휴대폰 사진 (세로)" image={stay.hero.mobileImage} onChange={(mobileImage) => mobileImage && set('hero', { mobileImage })} />
        </div>
      </AdminSection>

      <AdminSection title="공지 한 줄" description="첫 화면의 밤 줄 아래에 보여요. 날짜를 비우면 끌 때까지 보여요.">
        <Label className="flex min-h-11 items-center gap-3 text-label"><Switch checked={stay.notice.on} onCheckedChange={(on) => set('notice', { on })} /> 보이기</Label>
        <TextInput label="글" value={stay.notice.text} onChange={(text) => set('notice', { text })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <DateField label="보이는 첫날" value={stay.notice.from} clear="바로" onChange={(from) => set('notice', { from })} />
          <DateField label="보이는 마지막 날" value={stay.notice.until} clear="끌 때까지" onChange={(until) => set('notice', { until })} />
        </div>
      </AdminSection>

      <AdminSection title="마당 사진" description="같은 자리에서 찍은 사진을 넣으면 날씨만 바뀌는 것처럼 보여요.">
        <TextInput label="제목" value={stay.yard.title} onChange={(title) => set('yard', { title })} />
        <RowsEditor rows={stay.yard.scenes} noun="사진" blank={() => ({ name: '', image: stay.hero.image })} onChange={(scenes) => set('yard', { scenes })}>
          {(scene, change) => (
            <>
              <TextInput label="이름" value={scene.name} onChange={(name) => change({ name })} />
              <ImageField label="사진" image={scene.image} onChange={(image) => image && change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="하룻밤 순서">
        <TextInput label="제목" value={stay.day.title} onChange={(title) => set('day', { title })} />
        <RowsEditor rows={stay.day.scenes} noun="장면" blank={() => ({ time: '', text: '', image: stay.hero.mobileImage })} onChange={(scenes) => set('day', { scenes })}>
          {(scene, change) => (
            <>
              <TextInput label="때" value={scene.time} onChange={(time) => change({ time })} />
              <TextInput label="글" value={scene.text} onChange={(text) => change({ text })} />
              <ImageField label="사진" image={scene.image} onChange={(image) => image && change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="예약 받기">
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="들어오는 시간"><TimePicker value={stay.hours.checkIn} onChange={(checkIn) => set('hours', { checkIn })} className="h-11 bg-card" /></TextField>
          <TextField label="나가는 시간"><TimePicker value={stay.hours.checkOut} onChange={(checkOut) => set('hours', { checkOut })} className="h-11 bg-card" /></TextField>
          <NumberInput label="몇 달 뒤까지" unit="달" value={stay.bookableMonths} onChange={(bookableMonths) => put({ bookableMonths })} />
        </div>
      </AdminSection>

      <AdminSection title="예약할 때 묻는 것" description="이름과 전화번호, 부탁할 말은 늘 물어요.">
        <RowsEditor rows={questions} noun="질문" blank={() => ({ id: null, label: '', kind: 'choice' as const, options: ['', ''], required: false })} onChange={setQuestions}>
          {(question, change) => (
            <>
              <TextInput label="질문" value={question.label} onChange={(label) => change({ label })} />
              <PickChips label="답하는 방법" options={Object.values(KINDS)} value={KINDS[question.kind]} onChange={(label) => change({ kind: label === KINDS.choice ? 'choice' : 'text' })} />
              {question.kind === 'choice' ? <TextInput label="고를 것" multiline helperText="한 줄에 하나씩 적어 주세요." value={question.options.join('\n')} onChange={(value) => change({ options: value.split('\n') })} /> : null}
              <Label className="flex min-h-11 items-center gap-2.5 self-end text-label"><Checkbox checked={question.required} onCheckedChange={(required) => change({ required: required === true })} /> 꼭 답해야 해요</Label>
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="이용 안내">
        <Guides rows={stay.house} noun="안내" onChange={(house) => put({ house })} />
      </AdminSection>

      <AdminSection title="취소와 환불" description="공정거래위원회 소비자분쟁해결기준의 숙박업 표를 넣어 두었어요. 권고 기준이라 바꿀 수 있지만, 손님에게 불리하게 바꾸면 다툼이 생기기 쉬워요.">
        <RefundRows rows={stay.refund.rows} onChange={(rows) => set('refund', { rows })} />
        <p className="pt-4 text-label font-semibold">성수기</p>
        <RowsEditor rows={stay.refund.peaks} noun="성수기" blank={() => ({ from: '', until: '' })} onChange={(peaks) => set('refund', { peaks })}>
          {(peak, change) => (
            <>
              <TextInput label="첫날" value={peak.from} placeholder="07-15" onChange={(from) => change({ from })} />
              <TextInput label="마지막 날" value={peak.until} placeholder="08-24" onChange={(until) => change({ until })} />
            </>
          )}
        </RowsEditor>
        <TextInput label="덧붙이는 안내" multiline helperText="한 줄에 하나씩 적어 주세요." value={stay.refund.notes.join('\n')} onChange={(value) => set('refund', { notes: value.split('\n') })} />
      </AdminSection>

      <AdminSection title="둘레">
        <TextInput label="제목" value={stay.around.title} onChange={(title) => set('around', { title })} />
        <RowsEditor rows={stay.around.places} noun="곳" blank={() => ({ name: '', distance: '', text: '', image: stay.location.map, x: 50, y: 50 })} onChange={(places) => set('around', { places })}>
          {(place, change) => (
            <>
              <TextInput label="이름" value={place.name} onChange={(name) => change({ name })} />
              <TextInput label="거리" value={place.distance} onChange={(distance) => change({ distance })} />
              <TextInput label="소개" multiline value={place.text} onChange={(text) => change({ text })} />
              <ImageField label="사진" image={place.image} onChange={(image) => image && change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="오시는 길과 약도">
        <TextInput label="주소" value={stay.location.address} onChange={(address) => set('location', { address })} />
        <TextInput label="지도 주소" value={stay.location.mapUrl} placeholder="https://" helperText="네이버나 카카오 지도의 공유 주소를 넣으면 지도 단추가 생겨요." onChange={(mapUrl) => set('location', { mapUrl })} />
        <ImageField label="약도" image={stay.location.map} onChange={(map) => map && set('location', { map })} />
        <MapPicker
          stay={stay}
          target={Math.min(target, stay.around.places.length)}
          onTarget={setTarget}
          onMove={(spot) =>
            target === 0 ? set('location', spot) : set('around', { places: stay.around.places.map((place, index) => (index === target - 1 ? { ...place, ...spot } : place)) })
          }
        />
        <Guides rows={stay.location.guides} noun="오는 방법" onChange={(list) => set('location', { guides: list })} />
      </AdminSection>

      <AdminSection title="입금 계좌">
        <div className="grid gap-4 sm:grid-cols-3">
          <TextInput label="은행" value={stay.bank.bank} onChange={(bank) => set('bank', { bank })} />
          <TextInput label="계좌번호" value={stay.bank.account} onChange={(account) => set('bank', { account })} />
          <TextInput label="예금주" value={stay.bank.holder} onChange={(holder) => set('bank', { holder })} />
        </div>
      </AdminSection>

      <AdminSection title="연락처와 사업자 정보">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="전화" value={stay.contact.phone} onChange={(phone) => set('contact', { phone })} />
          <TextInput label="받는 시간" value={stay.contact.hours} onChange={(hours) => set('contact', { hours })} />
          <TextInput label="이메일" value={stay.contact.email} onChange={(email) => set('contact', { email })} />
          <TextInput label="대표" value={stay.contact.owner} onChange={(owner) => set('contact', { owner })} />
          <TextInput label="사업자등록번호" value={stay.contact.businessNumber} onChange={(businessNumber) => set('contact', { businessNumber })} />
          <TextInput label="숙박업 신고번호" value={stay.contact.lodgingNumber} onChange={(lodgingNumber) => set('contact', { lodgingNumber })} />
        </div>
      </AdminSection>

      <div className="sticky bottom-0 z-sticky -mx-5 border-t border-border bg-background px-5 py-4 sm:-mx-8 sm:px-8">
        {error ? <p role="alert" className="mb-3 text-label text-destructive">{error}</p> : null}
        <Button type="submit" disabled={busy} className="h-12 w-full sm:w-48">{busy ? '저장하는 중…' : '저장'}</Button>
      </div>
    </form>
  )
}

function Guides({ rows, noun, onChange }: { rows: Stay['house']; noun: string; onChange(rows: Stay['house']): void }) {
  return (
    <RowsEditor rows={rows} noun={noun} blank={() => ({ title: '', text: '' })} onChange={onChange}>
      {(row, change) => (
        <>
          <TextInput label="제목" value={row.title} onChange={(title) => change({ title })} />
          <TextInput label="내용" multiline value={row.text} onChange={(text) => change({ text })} />
        </>
      )}
    </RowsEditor>
  )
}
