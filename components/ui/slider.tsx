'use client'
import * as React from 'react'
import * as SliderPrimitive from '@radix-ui/react-slider'
import { cn } from '@/lib/utils'
function Slider({ className, ...props }: React.ComponentProps<typeof SliderPrimitive.Root>) {
  return (
    <SliderPrimitive.Root data-slot="slider" className={cn('relative flex h-8 w-full touch-none select-none items-center', className)} {...props}>
      <SliderPrimitive.Track className="relative h-1.5 grow rounded-full bg-white/25"><SliderPrimitive.Range className="absolute h-full rounded-full bg-white" /></SliderPrimitive.Track>
      <SliderPrimitive.Thumb aria-label={props['aria-label']} className="block size-6 rounded-full border-2 border-ardosia bg-white shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" />
    </SliderPrimitive.Root>
  )
}
export { Slider }
