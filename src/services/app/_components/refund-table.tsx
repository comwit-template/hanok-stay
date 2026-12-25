import { REFUND_COLUMNS, refundBack, refundWhen, type RefundColumn, type Stay } from '@/lib/stay'
import { cn } from '@/lib/utils'

const COLUMNS = Object.keys(REFUND_COLUMNS) as RefundColumn[]
const spoken = (date: string) => date.split('-').map(Number).join('.')

/** 취소한 때와 묵는 철에 따라 돌려드리는 비율. only 를 주면 그 예약에 맞는 칸만 보여 준다. */
export function RefundTable({ refund, only }: { refund: Stay['refund']; only?: RefundColumn }) {
  const columns = only ? [only] : COLUMNS
  return (
    <div>
      <table className="w-full border-y border-border text-left text-label tabular-nums">
        <caption className="sr-only">취소한 때에 따라 낸 값에서 돌려드리는 비율</caption>
        <thead>
          <tr className="border-b border-border align-bottom text-muted-foreground">
            <th scope="col" className="py-2.5 pr-2 font-medium">취소한 때</th>
            {columns.map((column) => (
              <th key={column} scope="col" className="py-2.5 pr-2 font-medium last:pr-0">
                {REFUND_COLUMNS[column].split(' ').map((word) => <span key={word} className={only ? undefined : 'block sm:inline'}>{word} </span>)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {refund.rows.toSorted((a, b) => b.days - a.days).map((row) => (
            <tr key={row.days}>
              <th scope="row" className="py-2.5 pr-2 font-medium whitespace-nowrap text-foreground">{refundWhen(row.days)}</th>
              {columns.map((column) => (
                <td key={column} className={cn('py-2.5 pr-2 whitespace-nowrap last:pr-0', row[column] ? 'text-foreground' : 'text-muted-foreground')}>{refundBack(row[column])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-label text-pretty text-muted-foreground">
        낸 값에서 돌려드리는 비율이에요. {refund.peaks.length ? `성수기는 ${refund.peaks.map(({ from, until }) => `${spoken(from)} – ${spoken(until)}`).join(', ')}` : ''}{refund.peaks.length ? ', ' : ''}주말은 금·토요일과 공휴일 전날 밤이고 들어오는 날로 정해요.
      </p>
      {refund.notes.length ? (
        <ul className="mt-3 space-y-1.5 text-label text-pretty">
          {refund.notes.map((note) => <li key={note}>{note}</li>)}
        </ul>
      ) : null}
    </div>
  )
}
