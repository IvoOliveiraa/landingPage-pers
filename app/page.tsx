import { Header } from '@/components/header'
import { Galeria } from '@/components/galeria'
import { Provador } from '@/components/ambiente3D'
import { Icon } from '@/components/icon'
import { Button } from '@/components/ui/button'
import { WHATSAPP, WHATSAPP_FLUTUANTE } from '@/lib/contato'

const servicos = ['Vendas de persianas', 'Consertos e lavagem de persianas', 'Transferência de persianas', 'Instalação de insulfilm residencial', 'Cortinas sob medida', 'Recorte e instalação de persianas']
const beneficios = [['credit-card', 'Aceitamos cartões'], ['journal-check', 'Orçamento sem compromisso'], ['cash-coin', 'Preço acessível'], ['rulers', 'Produtos sob medida']]

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section id="home" className="mx-auto grid max-w-340 items-center gap-10 px-[5vw] pb-10 pt-12 md:grid-cols-2 md:gap-10 lg:gap-14 lg:py-16">
          <div className="text-center md:text-left">
            <h1 className="mb-4 font-serif text-[clamp(1.9rem,4vw,2.7rem)] font-bold leading-tight">Transforme o seu ambiente com persianas e cortinas sob medida</h1>
            <p className="mx-auto mb-5 max-w-[56ch] md:mx-0 font-semibold">Desde 1976, a Paulo das Persianas é referência em persianas de qualidade, com produtos nacionais e importados.</p>
            <h3 className="mb-3 text-[1.1rem] font-bold">Se você busca eficiência e estilo, conheça nossos serviços:</h3>
            <div className="mx-auto mb-7 grid w-max max-w-full gap-2 text-left md:mx-0">
              {servicos.map(s => <h3 key={s} className="relative font-semibold before:absolute before:left-0 before:top-[.62em] text-red-500">{s}</h3>)}
            </div>
            <Button asChild size="lg"><a href={`http://wa.me/${WHATSAPP}`}>Faça seu orçamento sem compromisso</a></Button>
          </div>
          <div aria-label="Nossos benefícios" className="mx-auto grid aspect-square w-full max-w-130 grid-cols-2 grid-rows-2 gap-3 sm:gap-5">
            {beneficios.map(([i, t]) => (
              <div key={i} className="flex flex-col items-center justify-center gap-3 rounded-sm border border-linho bg-nevoa/50 p-3 text-center sm:gap-4">
                <Icon name={i} className="size-[clamp(2.25rem,9vw,3.5rem)] text-ardosia lg:size-14" /><h3 className="text-[clamp(.9rem,3.6vw,1.1rem)] font-bold leading-snug">{t}</h3>
              </div>
            ))}
          </div>
        </section>
        <Galeria />
        <Provador />
      </main>
      <footer className="bg-ardosia px-[5vw] py-4 text-center text-[.95rem] text-white">
        <p>&copy; {new Date().getFullYear()} Paulo das Persianas. Todos os direitos reservados.</p>
        <div className="fixed bottom-6 right-5 z-6 flex flex-col gap-2.5 text-white">
          <a href="#home" aria-label="Voltar ao topo" className="grid size-11.5 place-items-center rounded-full bg-[#25d366] shadow-[0_6px_16px_#0004]"><Icon name="arrow-up-short" className="size-9" /></a>
          <a href={`http://wa.me/${WHATSAPP_FLUTUANTE}`} aria-label="WhatsApp" className="grid size-11.5 place-items-center rounded-full bg-[#25d366] shadow-[0_6px_16px_#0004]"><Icon name="whatsapp" className="size-6.5" /></a>
        </div>
      </footer>
    </>
  )
}
