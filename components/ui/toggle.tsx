'use client'
import * as React from 'react'
import * as TogglePrimitive from '@radix-ui/react-toggle'
import { cn } from '@/lib/utils'
export const toggleClasses = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-border bg-white px-3.5 text-[.95rem] font-semibold text-foreground transition-[transform,background-color] active:scale-[.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=on]:border-tinta data-[state=on]:bg-tinta data-[state=on]:text-white md:min-h-9'
function Toggle({ className, ...props }: React.ComponentProps<typeof TogglePrimitive.Root>) {
  return <TogglePrimitive.Root data-slot="toggle" className={cn(toggleClasses, className)} {...props} />
}
export { Toggle }
