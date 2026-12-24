'use server'

import { kstToday } from '@/lib/booking'
import { roomSchema } from '@/lib/stay'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { bookingRepository, resourceRepository } from '@/server/repository'
import { assertUploaded, recordId, stayAction, toResource } from '@/server/stay'
import type { AdminRoomAPI } from '../types'

const _save: AdminRoomAPI['save'] = (id, room) =>
  stayAction(async () => {
    await requireAdmin()
    const parsed = roomSchema.parse(room)
    assertUploaded(parsed.photos)
    const { input, rates } = toResource(parsed)
    if (id === null) {
      await resourceRepository.create(input, rates)
      return
    }
    const roomId = recordId.parse(id)
    if (!parsed.active && (await bookingRepository.hasUpcoming(roomId, kstToday())))
      throw new ActionError('남은 예약이 있는 객실이에요. 예약을 마치거나 취소한 뒤 숨겨 주세요.')
    if (!(await resourceRepository.update(roomId, input, rates))) throw new ActionError('객실을 찾지 못했어요.')
  })

export const save = createAction(_save)
