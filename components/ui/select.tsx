'use client'
import * as React from 'react'
import * as SelectPrimitive from '@radix-ui/react-select'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/icon'

const Select = SelectPrimitive.Root
const SelectValue = SelectPrimitive.Value

function SelectTrigger({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger data-slot="select-trigger" className={cn('flex min-h-12 w-full items-center justify-between gap-2 rounded-md border border-white/20 bg-white/10 px-3.5 text-left text-[.95rem] font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white data-[state=open]:bg-white/20', className)} {...props}>
      <span className="flex min-w-0 items-center truncate">{children}</span>
      <SelectPrimitive.Icon asChild><Icon name="chevron-down" className="shrink-0 opacity-70" /></SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}
function SelectContent({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content data-slot="select-content" position="popper" sideOffset={6} collisionPadding={12} className={cn('z-50 max-h-[min(var(--radix-select-content-available-height),300px)] w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border border-border bg-white text-tinta shadow-xl', className)} {...props}>
        <SelectPrimitive.ScrollUpButton className="flex h-6 shrink-0 items-center justify-center bg-white text-tinta/70"><Icon name="chevron-down" className="rotate-180" /></SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport data-slot="select-viewport" className="p-1">{children}</SelectPrimitive.Viewport>
        <SelectPrimitive.ScrollDownButton className="flex h-6 shrink-0 items-center justify-center bg-white text-tinta/70"><Icon name="chevron-down" /></SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}
function SelectItem({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item data-slot="select-item" className={cn('relative flex min-h-11 cursor-pointer select-none items-center rounded-sm py-2 pl-3 pr-9 text-[.95rem] outline-none data-[highlighted]:bg-nevoa data-[state=checked]:font-bold md:min-h-9', className)} {...props}>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <span className="absolute right-3 grid size-4 place-items-center"><SelectPrimitive.ItemIndicator><Icon name="check2" className="size-4" /></SelectPrimitive.ItemIndicator></span>
    </SelectPrimitive.Item>
  )
}
export { Select, SelectValue, SelectTrigger, SelectContent, SelectItem }
