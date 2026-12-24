import type { QuestionInput, Stay } from '@/lib/stay'

/** 새로 더한 질문은 id 가 null 이다. */
export type EditedQuestion = QuestionInput & { id: string | null }
export type StayContent = { stay: Stay; questions: EditedQuestion[] }

export interface AdminStayAPI {
  find: () => Promise<StayContent>
  save: (content: StayContent) => Promise<void>
}
