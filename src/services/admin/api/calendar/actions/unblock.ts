'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { slotRepository } from '@/server/repository'
import { dayList, recordId, stayAction } from '@/server/stay'
import type { AdminCalendarAPI } from '../types'

const _unblock: AdminCalendarAPI['unblock'] = (roomId, days) =>
  stayAction(async () => {
    await requireAdmin()
    await slotRepository.unblock(recordId.parse(roomId), dayList.parse(days))
  })

export const unblock = createAction(_unblock)
