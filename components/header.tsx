'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { Icon } from '@/components/icon'
import { cn } from '@/lib/utils'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { LOGO_H, WHATSAPP } from '@/lib/contato'

const links = [['#home', 'Home'], ['#modelos', 'Modelos'], ['#ambiente', 'Ambiente 3D']]
const redes = [
  ['whatsapp', `http://wa.me/${WHATSAPP}`, 'WhatsApp'],
  ['instagram', 'https://www.instagram.com/paulo.persianas.1/', 'Instagram'],
  ['facebook', 'https://www.facebook.com/paulo.persianas.1', 'Facebook'],
]
function Redes({ className }: { className?: string }) {
  return (
    <div className={cn('items-center gap-1.5', className)}>
      {redes.map(([i, href, nome]) => (
        <a key={i} href={href} aria-label={nome} {...(i !== 'whatsapp' && { target: '_blank', rel: 'noopener' })} className="grid size-11 place-items-center text-[1.3rem] hover:text-ardosia"><Icon name={i} /></a>
      ))}
    </div>
  )
}
export function Header() {
  const ref = useRef<HTMLElement>(null)
  const [aberto, setAberto] = useState(false)
  const destino = useRef<string | null>(null)

  useEffect(() => {
    const el = ref.current!
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--hh', el.offsetHeight + 'px'))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <header ref={ref} className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-linho bg-white/95 px-[5vw] py-2 backdrop-blur">
      <a href="#home"><Image src="/assets/logo/logo.webp" alt="Paulo das Persianas" width={300} height={LOGO_H} priority className="h-auto w-33.5 md:w-37.5" /></a>
      <nav aria-label="Menu principal" className="hidden md:flex md:items-center md:gap-1.5">
        {links.map(([h, t]) => (
          <a key={h} href={h} className="rounded-full px-4 py-2 font-semibold transition-colors hover:bg-nevoa hover:text-ardosia">{t}</a>
        ))}
      </nav>
      <Redes className="hidden md:flex" />
      <Sheet open={aberto} onOpenChange={setAberto}>
        <SheetTrigger aria-label="Abrir menu" className="grid size-11 place-items-center rounded-full transition-colors hover:bg-nevoa md:hidden"><Icon name="list" className="size-8" /></SheetTrigger>
        <SheetContent onCloseAutoFocus={e => {
          e.preventDefault()
          const alvo = destino.current ? document.querySelector(destino.current) : null
          destino.current = null
          alvo?.scrollIntoView({ behavior: 'smooth' })
        }}>
          <SheetTitle className="px-6 pb-2 pt-5 font-serif text-xl font-bold">Menu</SheetTitle>
          <nav aria-label="Menu principal" className="flex flex-1 flex-col px-3">
            {links.map(([h, t]) => (
              <SheetClose key={h} asChild>
                <a href={h} onClick={ev => { ev.preventDefault(); destino.current = h; setAberto(false) }} className="rounded-md px-3 py-4 text-lg font-semibold transition-colors hover:bg-nevoa hover:text-ardosia">{t}</a>
              </SheetClose>
            ))}
          </nav>
          <Redes className="flex justify-center border-t border-nevoa py-4" />
        </SheetContent>
      </Sheet>
    </header>
  )
}
