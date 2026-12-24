import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminRooms from '../../../src/services/admin/page/rooms'

const meta = {
  id: 'admin-rooms',
  title: '어드민/객실과 사진',
  component: AdminRooms,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.rooms } } },
} satisfies Meta<typeof AdminRooms>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Editing: Story = {
  name: '고치기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole('button', { name: '온달 고치기' }))
    await expect(await within(document.body).findByRole('dialog')).toBeVisible()
  },
}
