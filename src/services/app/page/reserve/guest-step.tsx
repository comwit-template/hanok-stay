'use client'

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
      <h1 className={pageTitle}>누구 이름으로 할까요?</h1>
      <div className="mt-8 max-w-xl space-y-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <div id="guest-name">
            <TextField label="이름" required error={errors.name}>
              <Input value={guest.name} maxLength={20} autoComplete="name" onChange={(event) => onChange({ name: event.target.value })} className="h-13 bg-card text-body" />
            </TextField>
          </div>
          <div id="guest-phone">
            <TextField label="전화번호" required error={errors.phone}>
              <Input type="tel" inputMode="tel" autoComplete="tel" placeholder="010-0000-0000" value={guest.phone} onChange={(event) => onChange({ phone: formatPhone(event.target.value) })} className="h-13 bg-card text-body tabular-nums" />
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
        <TextField label="부탁할 말" helperText="못 드시는 음식이나 늦은 도착처럼 미리 알면 좋은 것을 적어 주세요.">
          <Textarea value={guest.memo} maxLength={300} onChange={(event) => onChange({ memo: event.target.value })} className="min-h-24 bg-card text-body" />
        </TextField>
        <div id="guest-agreed" className="border-t border-border pt-6">
          <Label className="flex min-h-11 items-center gap-3 text-body font-medium">
            <Checkbox checked={guest.agreed} onCheckedChange={(agreed) => onChange({ agreed: agreed === true })} className="size-5" />
            개인정보 수집과 이용에 동의해요
          </Label>
          <p className="mt-1 pl-8 text-label text-muted-foreground">이름과 전화번호, 적어 주신 내용을 예약을 확인하고 안내하는 데 쓰고, 묵고 가신 뒤 1년이 지나면 지워요. 동의하지 않으면 신청할 수 없어요.</p>
          {errors.agreed ? <p role="alert" className="mt-2 pl-8 text-label text-destructive">{errors.agreed}</p> : null}
        </div>
      </div>
    </>
  )
}
