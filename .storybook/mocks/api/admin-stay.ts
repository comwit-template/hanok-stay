import { fn } from 'storybook/test'
import type { AdminStayAPI } from '../../../src/services/admin/api/stay'
import { data } from './admin-data'

export const adminStay = {
  find: fn<AdminStayAPI['find']>(async () => structuredClone(data.stay)),
  save: fn<AdminStayAPI['save']>(async (content) => {
    data.stay = structuredClone(content)
  }),
} satisfies AdminStayAPI
