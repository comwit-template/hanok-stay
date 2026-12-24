import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminStay from '../../../src/services/admin/page/stay'

const meta = {
  id: 'admin-stay',
  title: '어드민/숙소 정보',
  component: AdminStay,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.stay } } },
} satisfies Meta<typeof AdminStay>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
