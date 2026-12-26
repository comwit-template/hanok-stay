'use client'

import { sampleSite } from '@/lib/site-mode'
import { formatPhone } from '@/lib/booking'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Chip } from '@/lib/components/ui/chip'
import { Input } from '@/lib/components/ui/input'
import { Label } from '@/lib/components/ui/label'
import { TextField } from '@/lib/components/ui/text-field'
import { Textarea } from '@/lib/components/ui/textarea'
import type { Question } from '@/lib/stay'
import { pageTitle } from '@/services/app/_components'

export type Guest = { name: string; phone: string; memo: string; answers: Record<string, string>; agreed: boolean }
export type GuestErrors = { name?: string; phone?: string; answers?: string; agreed?: string }
export const emptyGuest: Guest = { name: '', phone: '', memo: '', answers: {}, agreed: false }

export function GuestStep({ guest, questions, errors, onChange }: { guest: Guest; questions: Question[]; errors: GuestErrors; onChange(change: Partial<Guest>): void }) {
  const answer = (id: string, value: string) => onChange({ answers: { ...guest.answers, [id]: value } })
  return (
    <>
      <h1 className={pageTitle}>예약자 정보</h1>
      {sampleSite ? (
        <p className="mt-4 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">
          입력한 내용은 이 브라우저에만 저장합니다. 숙소에 전송하지 않으며 실제 예약이나 결제는 없습니다. 가명과 예시 전화번호를 사용해 주세요.
        </p>
      ) : null}
      <div className="mt-8 max-w-xl space-y-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <div id="guest-name">
            <TextField label="이름" required error={errors.name}>
              <Input value={guest.name} maxLength={20} autoComplete={sampleSite ? 'off' : 'name'} onChange={(event) => onChange({ name: event.target.value })} className="h-13 bg-card text-body" />
            </TextField>
          </div>
          <div id="guest-phone">
            <TextField label="전화번호" required error={errors.phone}>
              <Input type="tel" inputMode="tel" autoComplete={sampleSite ? 'off' : 'tel'} placeholder="010-0000-0000" value={guest.phone} onChange={(event) => onChange({ phone: formatPhone(event.target.value) })} className="h-13 bg-card text-body tabular-nums" />
            </TextField>
          </div>
        </div>
        <div id="guest-answers" className="space-y-7">
          {questions.map((question) =>
            question.kind === 'choice' ? (
              <div key={question.id} role="radiogroup" aria-label={question.label}>
                <p className="text-label font-semibold">{question.label}{question.required ? <span aria-hidden="true" className="text-destructive"> *</span> : null}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {question.options.map((option) => {
                    const on = guest.answers[question.id] === option
                    return (
                      <Chip key={option} variant={on ? 'solid' : 'outline'} role="radio" aria-checked={on} onClick={() => answer(question.id, on && !question.required ? '' : option)} className="h-12 bg-card px-4 text-body data-[on=true]:bg-foreground" data-on={on}>
                        {option}
                      </Chip>
                    )
                  })}
                </div>
              </div>
            ) : (
              <TextField key={question.id} label={question.label} required={question.required}>
                <Input value={guest.answers[question.id] ?? ''} maxLength={200} onChange={(event) => answer(question.id, event.target.value)} className="h-13 bg-card text-body" />
              </TextField>
            ),
          )}
          {errors.answers ? <p role="alert" className="text-label text-destructive">{errors.answers}</p> : null}
        </div>
        <TextField label="요청 사항" helperText="드시지 못하는 음식이나 늦은 도착 등 미리 알릴 사항을 적어 주세요.">
          <Textarea value={guest.memo} maxLength={300} onChange={(event) => onChange({ memo: event.target.value })} className="min-h-24 bg-card text-body" />
        </TextField>
        <div id="guest-agreed" className="border-t border-border pt-6">
          <Label className="flex min-h-11 items-center gap-3 text-body font-medium">
            <Checkbox checked={guest.agreed} onCheckedChange={(agreed) => onChange({ agreed: agreed === true })} className="size-5" />
            {sampleSite ? '이 브라우저에 저장하는 데 동의합니다' : '개인정보 수집·이용에 동의합니다'}
          </Label>
          <p className="mt-1 pl-8 text-label text-muted-foreground">{sampleSite
            ? '이 브라우저에서 최근 10건까지 확인할 수 있습니다. 공용 기기에서는 다른 사람이 볼 수 있습니다.'
            : '숙소는 예약 확인과 안내를 위해 이름, 전화번호와 입력 내용을 수집·이용하고 체크아웃 1년 후 삭제합니다. 동의하지 않으시면 신청할 수 없습니다.'}</p>
          {errors.agreed ? <p role="alert" className="mt-2 pl-8 text-label text-destructive">{errors.agreed}</p> : null}
        </div>
      </div>
    </>
  )
}
