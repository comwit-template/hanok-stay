import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { adminStay, type StayContent } from '@/services/admin/api/stay'
import { toastError } from '../../reason'
import { stay } from '../model'
import type { AdminStayActions } from '../types'

export const saveActions = action<AdminStayActions>(({ state }) => {
  class SaveActions {
    private model = state(stay)

    async save(content: StayContent) {
      if (this.model.busy) return
      this.model.busy = true
      try {
        await adminStay.save(content)
        await this.model.content.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
      } catch (error) {
        toastError(error)
      } finally {
        this.model.busy = false
      }
    }
  }
  return new SaveActions()
})
