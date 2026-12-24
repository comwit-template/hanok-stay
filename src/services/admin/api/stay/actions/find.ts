'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { questionRepository } from '@/server/repository'
import { readStay, stayAction } from '@/server/stay'
import type { AdminStayAPI } from '../types'

const _find: AdminStayAPI['find'] = () =>
  stayAction(async () => {
    await requireAdmin()
    const [stay, questions] = await Promise.all([readStay(), questionRepository.findAll()])
    return { stay, questions }
  })

export const find = createAction(_find)
