import { model, query } from '@comwit/state'
import { adminStay, type StayContent } from '@/services/admin/api/stay'
import type { AdminStayState } from './types'

export const stay = model<AdminStayState>({
  content: query<StayContent | null>({ initialData: null, queryFn: () => adminStay.find() }),
  busy: false,
})
