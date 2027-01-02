// Página de preços, no visual escuro da inicial.
import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Marca } from "@/components/marca";
import { PageLink } from "@/components/page-link";
import { linkWhatsapp } from "@/lib/igrejas";
import { PlanosPorPerfil } from "@/components/venda/planos-por-perfil";
import { Servicos } from "@/components/venda/secoes";

export const metadata: Metadata = {
  title: "Planos e preços | O editor",
  description: "Planos mensais de edição de vídeo para igrejas, criadores e empresas, e serviços avulsos sem mensalidade.",
};

// As perguntas de dinheiro ficam aqui, junto do preço; as demais estão na inicial.
const perguntas = [
  ["Como pago? Vocês emitem nota fiscal?", "Por Pix, antecipado: nos planos, antes de cada mês; nos trabalhos avulsos, antes de começar. Emitimos nota fiscal."],
  ["Posso cancelar quando quiser?", "Sim. Não há permanência mínima. Avise antes do próximo mês e o plano não é renovado."],
  ["E se eu não usar todos os vídeos do mês?", "Eles não acumulam para o mês seguinte. Por isso vale começar pelo plano que cabe na sua rotina."],
  ["O que conta como ajuste?", "Mudar o que já está no vídeo: um corte, um texto, uma cor, o tempo da legenda. Trocar o roteiro ou a gravação depois da primeira versão é um vídeo novo, e avisamos o valor antes de começar."],
];

export default function PlanosPage() {
  return (
    // Mesma troca de tokens da inicial: os componentes de planos usam background, foreground e muted.
    <div className="min-h-svh bg-background text-foreground [--background:#171716] [--foreground:#fffaf2] [--muted:#b5afa3]">
      <header>
        <nav className="mx-auto flex max-w-[100rem] items-center justify-between gap-4 px-5 py-5 sm:px-10">
          <PageLink href="/" className="text-2xl sm:text-[1.7rem]">
            <Marca />
          </PageLink>
          <div className="flex items-center gap-5 text-sm sm:gap-9">
            <a href="#servicos" className="hidden py-3 hover:underline md:block">Serviços avulsos</a>
            <PageLink href="/clientes/" className="inline-flex h-11 items-center rounded-full border border-foreground/40 px-5 font-medium hover:border-foreground">Entrar</PageLink>
          </div>
        </nav>
      </header>

      <main>
        <section id="planos" className="mx-auto max-w-7xl px-5 pb-20 pt-10 sm:px-10 sm:pb-28 sm:pt-16">
          <h1 className="mb-6 text-sm font-semibold uppercase tracking-[0.14em] text-muted">Planos e preços</h1>
          <PlanosPorPerfil />
        </section>

        <div className="border-t border-foreground/10">
          <Servicos />
        </div>

        <section className="border-t border-foreground/10">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-10 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <h2 className="text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl">Antes de fechar</h2>
            <div className="divide-y divide-foreground/15 border-y border-foreground/15">
              {perguntas.map(([p, r]) => (
                <details key={p} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-medium tracking-tight [&::-webkit-details-marker]:hidden">
                    {p}
                    <span aria-hidden="true" className="text-2xl font-normal transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-xl pb-6 leading-relaxed text-muted">{r}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-foreground/10">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-10 sm:py-28">
            <h2 className="max-w-3xl text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl">Não achou o seu caso?</h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">Conte o tipo de vídeo e a frequência. A gente indica um plano ou faz um orçamento.</p>
            <a
              href={linkWhatsapp("Olá! Vi os planos no site e quero conversar sobre o meu caso.")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex min-h-14 items-center justify-center rounded-full bg-agulha px-9 py-3 font-semibold text-white transition-transform hover:scale-[1.02]"
            >
              Falar no WhatsApp
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
