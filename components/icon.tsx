import { cn } from '@/lib/utils'
import { icons } from './icons'
export function Icon({ name, className }: { name: string; className?: string }) {
  return <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={cn('size-[1em]', className)} dangerouslySetInnerHTML={{ __html: icons[name] }} />
}
