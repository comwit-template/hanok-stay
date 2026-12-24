import { action } from '@comwit/state'
import { stay } from '../model'
import type { StayActions } from '../types'

export const loadActions = action<StayActions>(({ state }) => {
  class LoadActions {
    private model = state(stay)
    async refresh() {
      await this.model.view.refetch()
    }
  }
  return new LoadActions()
})
