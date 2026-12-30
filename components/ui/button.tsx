import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 text-center rounded-sm text-[.95rem] font-bold transition-[transform,background-color] active:scale-[.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: { default: 'bg-primary text-primary-foreground hover:bg-primary/90', outline: 'border border-border bg-white text-foreground hover:bg-accent' },
      size: { default: 'min-h-11 px-4 py-2', lg: 'min-h-12 px-6 py-3' }
    }, defaultVariants: { variant: 'default', size: 'default' }
  })
function Button({ className, variant, size, asChild = false, ...props }: React.ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'button'
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
export { Button, buttonVariants }
