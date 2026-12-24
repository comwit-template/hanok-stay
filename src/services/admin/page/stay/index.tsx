'use client'

import { Skeleton } from '@/lib/components/ui/skeleton'
import { AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { useAdminStay } from '@/services/admin/state/stay'
import { StayForm } from './stay-form'

export default function AdminStay() {
  const stay = useAdminStay((state) => ({ content: state.content.load(), busy: state.busy, actions: state.actions }))
  const { data, isError, error } = stay.content
  return (
    <AdminPage width="4xl">
      <AdminPageHeader title="숙소 정보" />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      {data ? <StayForm key={JSON.stringify(data.questions.map(({ id }) => id))} initial={data} busy={stay.busy} onSave={stay.actions.save} /> : isError ? null : <Skeleton className="h-96 w-full rounded-card" />}
    </AdminPage>
  )
}
