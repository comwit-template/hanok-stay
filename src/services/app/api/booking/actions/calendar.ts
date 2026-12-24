'use server'

import { createAction } from '@/lib/utils'
import { resourceRepository } from '@/server/repository'
import { bookableRange, publicNights, readNights, readStay, stayAction } from '@/server/stay'
import type { BookingAPI } from '../types'

const _calendar: BookingAPI['calendar'] = () =>
  stayAction(async () => {
    const [stay, rooms] = await Promise.all([readStay(), resourceRepository.findAll({ active: true })])
    const { today, until } = bookableRange(stay)
    const nights = await readNights(rooms.map(({ id }) => id), today, until)
    return { today, rooms: Object.fromEntries([...nights].map(([id, list]) => [id, publicNights(list)])) }
  })

export const calendar = createAction(_calendar)
