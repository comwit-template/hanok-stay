'use server'

import { createAction } from '@/lib/utils'
import { questionRepository, resourceRepository } from '@/server/repository'
import { presentRoom, readStay, stayAction } from '@/server/stay'
import type { StayAPI } from '../types'

const _find: StayAPI['find'] = () =>
  stayAction(async () => {
    const [stay, rows, questions] = await Promise.all([
      readStay(),
      resourceRepository.findAll({ active: true }),
      questionRepository.findAll(),
    ])
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    return { stay, rooms: rows.map((row) => presentRoom(row, rates.get(row.id)!)), questions }
  })

export const find = createAction(_find)
