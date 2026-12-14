'use client'
import * as React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/icon'
const Dialog = DialogPrimitive.Root
const DialogTrigger = DialogPrimitive.Trigger
const DialogTitle = DialogPrimitive.Title
function DialogContent({ className, children, ...props }: React.ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-tinta/80" />
      <DialogPrimitive.Content aria-describedby={undefined} className={cn('fixed left-1/2 top-1/2 z-50 max-h-[92svh] w-[min(92vw,620px)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-md bg-white p-4 text-tinta', className)} {...props}>
        {children}
        <DialogPrimitive.Close aria-label="Fechar" className="absolute right-2.5 top-2.5 grid size-11 place-items-center rounded-full border border-border bg-white/90"><Icon name="x-lg" className="text-base" /></DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}
export { Dialog, DialogTrigger, DialogTitle, DialogContent }
