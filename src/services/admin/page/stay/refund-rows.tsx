'use client'

import { PlusIcon, Trash2Icon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import { REFUND_COLUMNS, type RefundColumn, type Stay } from '@/lib/stay'

type Row = Stay['refund']['rows'][number]
const COLUMNS = Object.keys(REFUND_COLUMNS) as RefundColumn[]

/** 며칠 전까지 취소하면 몇 %를 빼는지 적는 표 */
export function RefundRows({ rows, onChange }: { rows: Row[]; onChange(rows: Row[]): void }) {
  const cell = (index: number, key: keyof Row, name: string) => (
    <Input
      inputMode="numeric"
      aria-label={`${index + 1}번째 줄 ${name}`}
      value={String(rows[index][key])}
      onChange={(event) => onChange(rows.map((row, i) => (i === index ? { ...row, [key]: Number(event.target.value.replaceAll(/\D/g, '').slice(0, 3)) } : row)))}
      className="h-10 w-full min-w-16 bg-card tabular-nums"
    />
  )
  return (
    <div>
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left text-label">
          <thead className="text-caption text-muted-foreground">
            <tr>
              <th scope="col" className="pr-3 pb-2 font-medium">며칠 전까지 (당일 0)</th>
              {COLUMNS.map((column) => <th key={column} scope="col" className="pr-3 pb-2 font-medium">{REFUND_COLUMNS[column]} 빼기 (%)</th>)}
              <th scope="col" className="sr-only">빼기</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((_row, index) => (
              <tr key={index}>
                <td className="pr-3 pb-2">{cell(index, 'days', '며칠 전')}</td>
                {COLUMNS.map((column) => <td key={column} className="pr-3 pb-2">{cell(index, column, REFUND_COLUMNS[column])}</td>)}
                <td className="pb-2"><Button type="button" variant="ghost" size="icon" onClick={() => onChange(rows.filter((_, i) => i !== index))} aria-label={`${index + 1}번째 줄 빼기`}><Trash2Icon /></Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Button type="button" variant="outline" className="mt-1 h-11 bg-card" onClick={() => onChange([...rows, { days: 0, offWeekday: 0, offWeekend: 0, peakWeekday: 0, peakWeekend: 0 }])}><PlusIcon /> 줄 더하기</Button>
    </div>
  )
}
