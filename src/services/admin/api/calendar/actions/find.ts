'use server'

import { daysBetween, isDay, kstToday } from '@/lib/booking'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { resourceRepository } from '@/server/repository'
import { readNights, stayAction } from '@/server/stay'
import type { AdminCalendarAPI, AdminNight } from '../types'

const _find: AdminCalendarAPI['find'] = (from, to) =>
  stayAction(async () => {
    await requireAdmin()
    if (!isDay(from) || !isDay(to) || daysBetween(from, to) < 1 || daysBetween(from, to) > 100)
      throw new ActionError('날짜를 다시 골라 주세요.')
    const rooms = await resourceRepository.findAll()
    const nights = await readNights(rooms.map(({ id }) => id), from, to)
    return {
      today: kstToday(),
      rooms: rooms.map(({ id, name, active }) => ({ id, name, active, nights: nights.get(id)! as AdminNight[] })),
    }
  })

export const find = createAction(_find)
