import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Around from '../../../src/services/app/page/around'

const meta = {
  id: 'app-around',
  title: '사용자/둘레',
  component: Around,
  parameters: { nextjs: { navigation: { pathname: '/around' } } },
} satisfies Meta<typeof Around>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
