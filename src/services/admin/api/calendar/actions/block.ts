'use server'

import { z } from 'zod'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { slotRepository } from '@/server/repository'
import { dayList, nightRanges, recordId, stayAction } from '@/server/stay'
import type { AdminCalendarAPI } from '../types'

const _block: AdminCalendarAPI['block'] = (roomId, days, reason) =>
  stayAction(async () => {
    await requireAdmin()
    const text = z.string().trim().max(60, '까닭은 60자까지 쓸 수 있어요.').parse(reason)
    if (!(await slotRepository.block(recordId.parse(roomId), 'night', nightRanges(dayList.parse(days)), text)))
      throw new ActionError('이미 예약되었거나 막은 날이 섞여 있어요. 빈 날만 골라 주세요.')
  })

export const block = createAction(_block)
