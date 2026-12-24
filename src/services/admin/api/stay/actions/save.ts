'use server'

import { questionsSchema, staySchema } from '@/lib/stay'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { questionRepository, siteRepository } from '@/server/repository'
import { assertUploaded, stayAction } from '@/server/stay'
import type { AdminStayAPI } from '../types'

const _save: AdminStayAPI['save'] = (content) =>
  stayAction(async () => {
    await requireAdmin()
    const [stay, questions] = [staySchema.parse(content.stay), questionsSchema.parse(content.questions)]
    assertUploaded(stay)
    await siteRepository.save(stay)
    await questionRepository.saveAll(questions)
  })

export const save = createAction(_save)
