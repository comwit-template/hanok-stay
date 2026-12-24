import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { bigButton, container, sectionTitle } from './styles'

/** 숨겼거나 주소가 틀린 상세 화면 */
export function Missing({ title, href, label }: { title: string; href: string; label: string }) {
  return (
    <section className={cn(container, 'py-28 text-center')}>
      <h1 className={sectionTitle}>{title}</h1>
      <Button asChild className={cn(bigButton, 'mt-8')}>
        <Link href={href}>{label}</Link>
      </Button>
    </section>
  )
}
