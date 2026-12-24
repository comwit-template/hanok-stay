import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminPrices from '../../../src/services/admin/page/prices'

const meta = {
  id: 'admin-prices',
  title: '어드민/가격과 막기',
  component: AdminPrices,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.prices } } },
} satisfies Meta<typeof AdminPrices>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Picked: Story = {
  name: '금·토 고르기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole('button', { name: '금·토 고르기' }))
    await expect(await canvas.findByRole('button', { name: '가격 바꾸기' })).toBeVisible()
  },
}
