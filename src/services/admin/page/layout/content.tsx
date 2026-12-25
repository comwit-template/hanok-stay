'use client'

import { CalendarDaysIcon, HouseIcon, ImageIcon, ListIcon, UserRoundCogIcon } from '@comwit/ui/icons'

import { BrandMark } from '@/lib/components/brand-mark'
import { adminRoutes } from '@/lib/admin-routes'
import { useAdminUser } from '@/services/admin/state/user'
import { AdminShell, type AdminNavGroup } from '@/services/admin/_components'

const navGroups: AdminNavGroup[] = [
  {
    label: '예약',
    items: [
      { label: '예약', href: adminRoutes.dashboard, icon: ListIcon },
      { label: '가격과 막기', href: adminRoutes.prices, icon: CalendarDaysIcon },
    ],
  },
  {
    label: '숙소',
    items: [
      { label: '객실과 사진', href: adminRoutes.rooms, icon: ImageIcon },
      { label: '숙소 정보', href: adminRoutes.stay, icon: HouseIcon },
    ],
  },
  {
    label: '설정',
    items: [{ label: '내 계정', href: adminRoutes.account, icon: UserRoundCogIcon }],
  },
]

const adminBrand = (
  <span className="flex items-baseline gap-3 text-foreground">
    <BrandMark className="text-[1.375rem]" />
    <span className="text-label font-normal text-muted-foreground">숙소 관리</span>
  </span>
)

/** Keep user subscriptions and UI in children of the hydration adapter. */
export function AdminLayoutContent({
  children,
}: {
  children: React.ReactNode
}) {
  const adminUser = useAdminUser((state) => ({
    me: state.me.data,
    actions: state.actions,
  }))

  async function handleSignOut() {
    await adminUser.actions.signOut()
  }

  if (!adminUser.me) return null

  return (
    <AdminShell
      brand={adminBrand}
      navGroups={navGroups}
      homeHref={adminRoutes.dashboard}
      onSignOut={handleSignOut}
      breadcrumbRoot="관리"
    >
      {children}
    </AdminShell>
  )
}
