import type { Query } from '@comwit/state'
import type { StayContent } from '@/services/admin/api/stay'

export type { EditedQuestion, StayContent } from '@/services/admin/api/stay'
export type AdminStayState = { content: Query<StayContent | null>; busy: boolean }
export type AdminStayActions = { save(content: StayContent): Promise<void> }
