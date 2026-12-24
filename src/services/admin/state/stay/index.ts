'use client'

export * from './types'

import { create } from '@comwit/state'
import { saveActions } from './actions/save'
import { stay } from './model'
import type { AdminStayActions, AdminStayState } from './types'

export const useAdminStay = create<AdminStayState, AdminStayActions>(stay, { actions: [saveActions] })
