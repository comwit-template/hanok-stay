import brand from '@/lib/brand.json'
import { cn } from '@/lib/utils'

/** 글자로만 쓰는 로고. 이름은 src/lib/brand.json, 연결한 뒤에는 관리자의 숙소 이름을 쓴다. */
export function BrandMark({ name = brand.name, className }: { name?: string; className?: string }) {
  return <span className={cn('-mr-[0.2em] font-brand leading-none font-normal tracking-[0.2em] whitespace-nowrap', className)}>{name}</span>
}
