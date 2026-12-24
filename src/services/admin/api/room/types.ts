import type { RoomInput } from '@/lib/stay'

export type AdminRoom = RoomInput & { id: string }

export interface AdminRoomAPI {
  /** 숨긴 객실까지 모두, 보이는 차례대로 */
  findAll: () => Promise<AdminRoom[]>
  /** id 가 null 이면 새 객실을 맨 뒤에 만든다. */
  save: (id: string | null, room: RoomInput) => Promise<void>
  /** 보이는 차례를 바꾼다. */
  reorder: (ids: string[]) => Promise<void>
}
