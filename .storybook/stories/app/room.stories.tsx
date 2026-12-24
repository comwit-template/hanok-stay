import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import RoomDetail from '../../../src/services/app/page/room'

const meta = {
  id: 'app-room',
  title: '사용자/객실 상세',
  component: RoomDetail,
  parameters: { nextjs: { navigation: { pathname: '/rooms/bandal', segments: [['slug', 'bandal']] } } },
} satisfies Meta<typeof RoomDetail>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Missing: Story = {
  name: '없는 객실',
  parameters: { nextjs: { navigation: { pathname: '/rooms/none', segments: [['slug', 'none']] } } },
}
