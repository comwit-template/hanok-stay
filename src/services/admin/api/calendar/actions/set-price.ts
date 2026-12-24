'use server'

import { z } from 'zod'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { resourceRepository } from '@/server/repository'
import { dayList, recordId, stayAction } from '@/server/stay'
import type { AdminCalendarAPI } from '../types'

const priceSchema = z.number().int('가격을 숫자로 적어 주세요.').min(1000, '1,000원부터 정할 수 있어요.').max(100_000_000)

const _setPrice: AdminCalendarAPI['setPrice'] = (roomId, days, price) =>
  stayAction(async () => {
    await requireAdmin()
    await resourceRepository.setDayPrice(recordId.parse(roomId), dayList.parse(days), priceSchema.nullable().parse(price))
  })

export const setPrice = createAction(_setPrice)
