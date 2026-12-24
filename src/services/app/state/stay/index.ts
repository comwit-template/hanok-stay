'use client'

export * from './types'

import { create } from '@comwit/state'
import { loadActions } from './actions/load'
import { stay } from './model'
import type { StayActions, StayState } from './types'

export const useStay = create<StayState, StayActions>(stay, { actions: [loadActions] })
