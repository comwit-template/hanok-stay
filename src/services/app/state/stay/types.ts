import type { Query } from '@comwit/state'
import type { StayView } from '@/lib/stay'

export type StayState = { view: Query<StayView | null> }
export type StayActions = { refresh(): Promise<void> }
