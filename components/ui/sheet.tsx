'use client'
import * as React from 'react'
import * as SheetPrimitive from '@radix-ui/react-dialog'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/icon'
const Sheet = SheetPrimitive.Root
const SheetTrigger = SheetPrimitive.Trigger
const SheetClose = SheetPrimitive.Close
const SheetTitle = SheetPrimitive.Title
function SheetContent({ className, children, ...props }: React.ComponentProps<typeof SheetPrimitive.Content>) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Overlay className="fixed inset-0 z-50 bg-tinta/60 backdrop-blur-[2px] data-[state=closed]:animate-[fade-out_.2s_ease-in_forwards] data-[state=open]:animate-[fade-in_.25s_ease-out]" />
      <SheetPrimitive.Content
        aria-describedby={undefined}
        className={cn('fixed inset-y-0 right-0 z-50 flex h-full w-[min(86vw,340px)] flex-col bg-white shadow-[-16px_0_40px_#0003] outline-none data-[state=closed]:animate-[sheet-out_.25s_ease-in_forwards] data-[state=open]:animate-[sheet-in_.32s_cubic-bezier(.22,1,.36,1)]', className)}
        {...props}
      >
        {children}
        <SheetPrimitive.Close aria-label="Fechar menu" className="absolute right-3 top-3 grid size-11 place-items-center rounded-full text-tinta transition-colors hover:bg-nevoa focus-visible:outline-2 focus-visible:outline-ring"><Icon name="x-lg" className="text-lg" /></SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  )
}
export { Sheet, SheetTrigger, SheetClose, SheetTitle, SheetContent }
