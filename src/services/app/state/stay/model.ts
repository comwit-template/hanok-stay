import { model, query } from '@comwit/state'
import type { StayView } from '@/lib/stay'
import { stayApi } from '../source'
import type { StayState } from './types'

export const stay = model<StayState>({
  view: query<StayView | null>({ initialData: null, queryFn: () => stayApi.find() }),
})
