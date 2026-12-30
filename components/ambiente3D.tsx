'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '@/components/icon'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { tipos, type Estado } from '@/lib/tipos'
import { WHATSAPP } from '@/lib/contato'

type Foto = { imagem: string; alt: string }
type Cena = { atualizar(e: unknown, o?: string): void; destruir(): void }
const salas = { sala: 'sala', casal: 'quarto de casal', solteiro: 'quarto de solteiro' } as const
const paredes = [['auto', 'Automática'], ['#efebe4', 'Off-white'], ['#d9cbb6', 'Areia'], ['#a8937c', 'Greige'], ['#9a9ea1', 'Cinza']]
const derivar = (e: Estado) => {
  const t = tipos[e.tipo]
  const c = t.cores.find(x => x.nome === e.cor) ?? t.cores[0]
  return { ...e, cor: c.nome, hex: c.hex, forma: t.forma, foto: c.foto }
}
const Rotulo = ({ children }: { children: ReactNode }) => <span className="mb-2 block text-sm font-bold text-white">{children}</span>

// Some a foto anterior na troca; mostra o carregamento e permite tentar de novo se falhar
function FotoReal({ foto, className, caixa }: { foto: Foto; className: string; caixa: string }) {
  const [estado, setEstado] = useState<'carregando' | 'ok' | 'erro'>('carregando')
  const [tentativa, setTentativa] = useState(0)
  const tentar = () => { setEstado('carregando'); setTentativa(t => t + 1) }
  return (
    <span className={`relative block overflow-hidden rounded-md bg-linho ${caixa}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={tentativa} src={foto.imagem} alt={foto.alt} decoding="async" onLoad={() => setEstado('ok')} onError={() => setEstado('erro')} className={`${className} ${estado === 'ok' ? '' : 'opacity-0'}`} />
      {estado !== 'ok' && (
        <span role={estado === 'erro' ? 'button' : 'status'} onClick={estado === 'erro' ? ev => { ev.preventDefault(); ev.stopPropagation(); tentar() } : undefined} className="absolute inset-0 grid place-items-center p-1 text-center text-xs font-semibold text-tinta">
          {estado === 'erro' ? 'Falhou. Toque para tentar de novo' : 'Carregando foto…'}
        </span>
      )}
    </span>
  )
}

export function Provador() {
  const [e, setE] = useState<Estado>({ tipo: 'solar', cor: 'Branca', sala: 'sala', abrir: 0.35, parede: 'auto' })
  const [fotos, setFotos] = useState<Foto[]>([])
  const [status, setStatus] = useState('Montando o ambiente…')
  const [dica, setDica] = useState(true)
  const [escolheu, setEscolheu] = useState(false) // o destaque some depois da primeira escolha
  const secao = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null)
  const cena = useRef<Cena | null>(null), atual = useRef(e)
  const d = derivar(e), foto = fotos[d.foto]
  const mudar = (p: Partial<Estado>, o: string) => {
    if (o === 'tipo' || o === 'cor') setEscolheu(true)
    const n = derivar({ ...atual.current, ...p })
    atual.current = n; setE(n); cena.current?.atualizar(n, o)
  }
  useEffect(() => { fetch('/produtos.json').then(r => r.json()).then(setFotos).catch(() => { }) }, [])
  useEffect(() => {
    let vivo = true
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches
    // O 3D só é carregado quando a seção está perto de aparecer na tela
    const io = new IntersectionObserver(avisos => {
      if (!avisos.some(a => a.isIntersecting)) return
      io.disconnect()
      import('@/lib/sala3d').then(m => {
        if (!vivo || !canvas.current) return
        cena.current = m.criarCena(canvas.current, calmo)
        setStatus('')
        cena.current.atualizar(derivar(atual.current), 'tipo')
      }).catch(() => setStatus('Não foi possível abrir o 3D neste aparelho.'))
    }, { rootMargin: '600px' })
    if (secao.current) io.observe(secao.current)
    return () => { vivo = false; io.disconnect(); cena.current?.destruir(); cena.current = null }
  }, [])
  const msg = `Olá! Gostaria de fazer um orçamento da ${tipos[d.tipo].nome}, cor ${d.cor}, para ${salas[d.sala]}.`
  const legendaFoto = `Foto real: ${tipos[d.tipo].nome}, ${d.cor.toLowerCase()}`

  return (
    <>
      <section id="ambiente" className="mx-auto max-w-375 px-[5vw] pb-5 pt-10">
        <h2 className="mb-4 font-serif text-[clamp(1.7rem,3.5vw,2.4rem)] font-bold leading-tight text-center">Escolha com mais segurança</h2>
        <p className="max-w-full font-semibold text-center">Simule modelos e cores em um ambiente 3D para ter uma ideia do resultado. A imagem é ilustrativa e os detalhes reais são confirmados por nossa equipe no orçamento e na visita técnica.</p>
      </section>
      <section ref={secao} className="bg-[#232c31] py-6 text-[#f4f2ee] md:py-8">
        <div className="mx-auto max-w-375 px-[5vw]">
          <div className="sticky top-(--hh,64px) z-3 h-[50svh] min-h-75 overflow-hidden rounded-xl bg-nevoa shadow-[0_24px_60px_#0007] md:h-[min(56svh,640px)]">
            <canvas ref={canvas} id="cena" aria-label="Ambiente em 3D com a persiana escolhida. Arraste para olhar em volta." onPointerDown={() => setDica(false)} className="block size-full cursor-grab touch-pan-y" />
            <p id="status" className="absolute inset-x-4 bottom-4 text-tinta empty:hidden">{status}</p>
            {dica && <p className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/65 px-3 py-1.5 text-xs text-white">Arraste a imagem para olhar em volta</p>}
            {foto && (
              <Dialog>
                <DialogTrigger asChild>
                  <button type="button" aria-label="Ampliar a foto real" className="absolute right-3 top-3 z-1 w-[min(30%,120px)] cursor-zoom-in rounded-lg bg-white p-1.5 text-left text-xs leading-tight text-tinta shadow-[0_8px_24px_#0005] transition-transform hover:scale-[1.03] md:w-[min(26%,200px)]">
                    <FotoReal key={foto.imagem} foto={foto} caixa="aspect-4/3 w-full" className="block size-full object-cover" />
                    <span className="hidden pt-1.5 font-semibold md:block">{legendaFoto}</span>
                    <span className="hidden text-[11px] text-ardosia md:block">Clique para ampliar</span>
                    <Icon name="arrows-angle-expand" className="absolute right-2.5 top-2.5 size-6 rounded-full bg-black/65 p-1 text-white" />
                  </button>
                </DialogTrigger>
                <DialogContent>
                  <DialogTitle className="sr-only">Foto real ampliada</DialogTitle>
                  <FotoReal key={foto.imagem} foto={foto} caixa="h-[60svh] w-full" className="block size-full object-contain" />
                  <p className="mt-2.5 text-center font-semibold">{legendaFoto}</p>
                </DialogContent>
              </Dialog>
            )}
          </div>
          <div className="mt-5 grid gap-5 rounded-xl bg-white/5 p-4 ring-1 ring-white/10 sm:grid-cols-2 md:p-5 lg:grid-cols-3 lg:gap-x-8">
            <p className="rounded-lg bg-[#f2b84b] px-4 py-3 text-center text-base font-bold leading-snug text-tinta sm:col-span-2 lg:col-span-3">
              <span aria-hidden>👇 </span><span className="md:hidden">Toque</span><span className="hidden md:inline">Clique</span> nas opções abaixo para trocar a persiana, a cor, o ambiente e a cor da parede, ou para abrir e fechar a persiana.
            </p>
            <div><Rotulo>Escolha a persiana</Rotulo>
              <div className="relative">
                {!escolheu && <span aria-hidden className="pointer-events-none absolute -inset-1 rounded-lg ring-4 ring-[#f2b84b] motion-safe:animate-pulse" />}
                <Select value={e.tipo} onValueChange={v => mudar({ tipo: v }, 'tipo')}>
                  <SelectTrigger aria-label="Modelo"><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(tipos).map(([k, t]) => <SelectItem key={k} value={k}>{t.nome}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Rotulo>Escolha a cor: {d.cor}</Rotulo>
              <ToggleGroup type="single" value={d.cor} onValueChange={v => v && mudar({ cor: v }, 'cor')} className="gap-2.5">
                {tipos[d.tipo].cores.map(c => (
                  <ToggleGroupItem key={c.nome} value={c.nome} aria-label={c.nome} title={c.nome} style={{ background: c.hex }} className="size-11 rounded-full p-0 data-[state=on]:border-linho data-[state=on]:bg-transparent data-[state=on]:outline-2 data-[state=on]:outline-offset-2 data-[state=on]:outline-white md:size-10 md:min-h-0" />
                ))}
              </ToggleGroup>
            </div>
            <div><Rotulo>{tipos[d.tipo].controle}: arraste a bolinha ({Math.round(e.abrir * 100)}%)</Rotulo>
              <Slider aria-label={tipos[d.tipo].controle} min={0} max={100} step={1} value={[Math.round(e.abrir * 100)]} onValueChange={([v]) => mudar({ abrir: v / 100 }, 'abrir')} />
            </div>
            <div><Rotulo>Escolha o ambiente</Rotulo>
              <Select value={e.sala} onValueChange={v => mudar({ sala: v as Estado['sala'] }, 'sala')}>
                <SelectTrigger aria-label="Ambiente"><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(salas).map(([k, n]) => <SelectItem key={k} value={k}>{n[0].toUpperCase() + n.slice(1)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Rotulo>Escolha a cor da parede</Rotulo>
              <Select value={e.parede} onValueChange={v => mudar({ parede: v }, 'parede')}>
                <SelectTrigger aria-label="Cor da parede"><SelectValue /></SelectTrigger>
                <SelectContent>{paredes.map(([k, n]) => <SelectItem key={k} value={k}>{k !== 'auto' && <span className="mr-2 inline-block size-3.5 shrink-0 rounded-full border border-black/20 align-middle" style={{ background: k }} />}{n}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-3 sm:col-span-2 lg:col-span-1 lg:justify-end">
              <Button asChild size="lg" className="w-full"><a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`}>Pedir orçamento desta persiana</a></Button>
              <small className="text-white/60">Simulação ilustrativa. Cores e texturas reais são confirmadas na visita.</small>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}