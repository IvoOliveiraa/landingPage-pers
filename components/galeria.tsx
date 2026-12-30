'use client'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { tipos } from '@/lib/tipos'
import { WHATSAPP } from '@/lib/contato'

type Foto = { imagem: string; alt: string }
// Cor de cada foto, na mesma ordem de public/produtos.json (foto nova: acrescente a cor aqui)
const modelos: [string, string[]][] = [
    ['pvc', ['Branco', 'Preto', 'Branco', 'Bege', 'Bege']],
    ['vtecido', ['Branco']],
    ['blackout', ['Branco', 'Branco', 'Cinza', 'Marrom claro', 'Branco']],
    ['solar', ['Branca', 'Branca', 'Preta']],
    ['aluminio', ['Marrom claro', 'Azul']],
    ['madeira', ['Marrom escuro', 'Avermelhada', 'Marrom claro']],
    ['vision', ['Cinza', 'Branca', 'Preta', 'Marrom']],
    ['romana', ['Cinza', 'Bege', 'Branca', 'Bege', 'Marrom escuro']],
    ['japonesa', ['Branca', 'Bege', 'Branca', 'Branca', 'Bege']],
    ['wave', ['Branca', 'Bege', 'Branca']],
    ['americana', ['Branca', 'Bege']],
    ['macho', ['Branca']],
]
const itens = modelos.flatMap(([tipo, cores]) => cores.map(cor => ({ nome: tipos[tipo].nome, cor })))

export function Galeria() {
    const [fotos, setFotos] = useState<Foto[]>([])
    const [aberta, setAberta] = useState<number | null>(null)
    const [carregada, setCarregada] = useState('')
    const fileira = useRef<HTMLDivElement>(null), toque = useRef(0)
    const [pontas, setPontas] = useState({ inicio: true, fim: false })
    // Desabilita os botões quando a fileira chega no início ou no fim
    const medir = () => {
        const f = fileira.current
        if (f) setPontas({ inicio: f.scrollLeft <= 2, fim: f.scrollLeft + f.clientWidth >= f.scrollWidth - 2 })
    }
    useEffect(() => {
        medir()
        window.addEventListener('resize', medir)
        return () => window.removeEventListener('resize', medir)
    }, [fotos])
    useEffect(() => { fetch('/produtos.json').then(r => r.json()).then(setFotos).catch(() => { }) }, [])
    const passar = (n: number) => setAberta(a => a === null ? a : (a + n + fotos.length) % fotos.length)
    const rolar = (n: number) => fileira.current?.scrollBy({ left: n * fileira.current.clientWidth * 0.8, behavior: 'smooth' })
    if (!fotos.length) return null
    const foto = aberta === null ? null : fotos[aberta]
    const item = aberta === null ? null : itens[aberta]

    return (
        <section id="modelos" aria-labelledby="titulo-modelos" className="mx-auto max-w-375 px-[5vw] py-8">
            <h2 id="titulo-modelos" className="mb-2 text-center font-serif text-[clamp(1.7rem,3.5vw,2.4rem)] font-bold leading-tight">Veja nossos modelos</h2>
            <p className="mb-5 text-center font-semibold">Toque em uma foto para ampliar e visualizar as cores. Passe para o lado para ver nossos modelos.</p>
            <div ref={fileira} onScroll={medir} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
                {modelos.map(([tipo]) => {
                    const i = itens.findIndex(x => x.nome === tipos[tipo].nome)
                    return fotos[i] && (
                        <button key={tipo} type="button" onClick={() => setAberta(i)} className="w-[68%] shrink-0 cursor-zoom-in snap-start overflow-hidden rounded-lg border border-linho bg-white text-tinta sm:w-60">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={fotos[i].imagem} alt={fotos[i].alt} loading="lazy" decoding="async" className="block aspect-4/3 w-full object-cover" />
                            <span className="block px-3 py-3 text-base font-bold leading-snug">{tipos[tipo].nome}</span>
                        </button>
                    )
                })}
            </div>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
                <Button variant="outline" size="lg" disabled={pontas.inicio} onClick={() => rolar(-1)}>← Voltar</Button>
                <Button variant="outline" size="lg" disabled={pontas.fim} onClick={() => rolar(1)}>Mais modelos →</Button>
            </div>

            <Dialog open={aberta !== null} onOpenChange={v => !v && setAberta(null)}>
                {foto && item && (
                    <DialogContent onKeyDown={ev => { if (ev.key === 'ArrowLeft') passar(-1); if (ev.key === 'ArrowRight') passar(1) }}>
                        <DialogTitle className="min-h-11 pr-14 text-lg font-bold leading-snug">{item.nome}</DialogTitle>
                        <p className="mb-2 font-semibold">Cor: {item.cor} · {aberta! + 1} de {fotos.length}</p>
                        <div className="relative h-[52svh]"
                            onTouchStart={ev => { toque.current = ev.touches[0].clientX }}
                            onTouchEnd={ev => { const d = ev.changedTouches[0].clientX - toque.current; if (Math.abs(d) > 50) passar(d > 0 ? -1 : 1) }}>
                            {carregada !== foto.imagem && <p className="absolute inset-0 grid place-items-center font-semibold">Carregando foto…</p>}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img key={foto.imagem} src={foto.imagem} alt={foto.alt} onLoad={() => setCarregada(foto.imagem)} className="relative size-full object-contain" />
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-3">
                            <Button variant="outline" size="lg" onClick={() => passar(-1)}>← Anterior</Button>
                            <Button variant="outline" size="lg" onClick={() => passar(1)}>Próxima →</Button>
                        </div>
                        <Button asChild size="lg" className="mt-3 w-full whitespace-normal text-center">
                            <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Olá! Gostaria de fazer um orçamento da ${item.nome}, cor ${item.cor}.`)}`}>Pedir orçamento desse modelo</a>
                        </Button>
                    </DialogContent>
                )}
            </Dialog>
        </section>
    )
}