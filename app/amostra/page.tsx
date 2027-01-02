// AMOSTRA LOCAL da nova página inicial. Não publicar: aprovada, vira app/page.tsx e esta pasta sai.
import type { Metadata } from "next";
import Image from "next/image";
import { ChurchFilm } from "@/components/church-film";
import { Footer } from "@/components/footer";
import { Marca } from "@/components/marca";
import { PageLink } from "@/components/page-link";
import { ShowReel } from "@/components/show-reel";
import { linkWhatsapp } from "@/lib/igrejas";
import { basePath, site } from "@/lib/site";
import { Valor } from "./campo";
import { type Campo, depoimentos as todosDepoimentos, emEdicao } from "./conteudo";
import { Trecho } from "./exemplos";
import { PlanosPorPerfil } from "./planos-por-perfil";
import { Caminhos, Clientes, Servicos, TiposDeEdicao } from "./secoes";

const tituloPagina = "O editor | Edição de vídeo para igrejas, criadores e empresas";
const descricaoPagina =
  "Mande a gravação, ou só textos e fotos, e receba o vídeo pronto para publicar. Planos para igrejas a partir de R$ 250 por mês; para criadores e empresas, a partir de R$ 640.";

export const metadata: Metadata = {
  title: tituloPagina,
  description: descricaoPagina,
  openGraph: {
    title: tituloPagina,
    description: descricaoPagina,
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: `${basePath}/photos/venda-compartilhar.jpg`,
        width: 1200,
        height: 630,
        alt: "O editor: Mande bruto. Receba pronto.",
      },
    ],
  },
  robots: { index: false, follow: false },
};

const depoimentos = todosDepoimentos.filter((d) => d.texto || emEdicao);

const passos = [
  { titulo: "Você envia", texto: "Coloque fotos, vídeos e textos na pasta do seu projeto. Gravação de celular serve." },
  { titulo: "Nós editamos", texto: "Você acompanha a situação de cada vídeo pelo portal, sem precisar perguntar." },
  { titulo: "Você confere e publica", texto: "Pause no ponto que quer mudar e escreva o ajuste ali mesmo. O arquivo em alta fica no portal para baixar." },
];

const perguntas: { p: string; r: Campo }[] = [
  { p: "Preciso de câmera profissional?", r: "Não. O celular resolve na maioria dos casos. Som limpo e boa luz fazem mais diferença do que a câmera." },
  { p: "Vocês vão até o local gravar?", r: "Não. Trabalhamos com o material que você já gravou. Na animação com locução, nem gravação é preciso: bastam textos, fotos e logo." },
  { p: "Em quanto tempo o vídeo fica pronto?", r: "A primeira versão de cortes e anúncios sai em 3 dias úteis, e a de vídeos longos, em 5. O prazo conta a partir do envio de todo o material. O informativo das igrejas segue o calendário semanal, e em trabalho sob medida o prazo vai junto com o orçamento." },
  { p: "Quantos ajustes posso pedir?", r: "Nos planos, até 2 rodadas por vídeo. Nos demais trabalhos, a quantidade fica escrita na proposta." },
  { p: "O que conta como ajuste?", r: "Mudar o que já está no vídeo: um corte, um texto, uma cor, o tempo da legenda. Trocar o roteiro ou a gravação depois da primeira versão é um vídeo novo, e avisamos o valor antes de começar." },
  { p: "E se eu não escolher os trechos dos cortes?", r: "Nós escolhemos. Se você já sabe o que quer, mande o minuto de início e fim junto com a gravação." },
  { p: "A locução é feita por uma pessoa?", r: "Usamos voz gerada por inteligência artificial, com texto e ritmo revisados na edição. Se você preferir um locutor, orçamos à parte." },
  { p: "Como pago? Vocês emitem nota fiscal?", r: "Por Pix, antecipado: nos planos, antes de cada mês; nos trabalhos avulsos, antes de começar. Emitimos nota fiscal." },
  { p: "Posso cancelar quando quiser?", r: "Sim. Não há permanência mínima. Avise antes do próximo mês e o plano não é renovado." },
  { p: "As músicas podem dar problema de direito autoral?", r: "Usamos trilhas licenciadas do Envato. Se alguma plataforma apontar a música, mandamos o certificado da licença para você contestar." },
  { p: "E se eu não usar todos os vídeos do mês?", r: "Eles não acumulam para o mês seguinte. Por isso vale começar pelo plano que cabe na sua rotina." },
  { p: "Por quanto tempo vocês guardam os arquivos?", r: "Por 30 dias, tanto o material bruto quanto o vídeo final. Depois disso, a cópia definitiva fica com você." },
  { p: "Vocês garantem visualizações?", r: "Não. O alcance depende do assunto, do público e da plataforma. O que entregamos é um vídeo bem editado, no combinado." },
];

const botao =
  "inline-flex min-h-12 items-center justify-center rounded-full px-7 py-3 text-center text-sm font-medium transition-transform hover:scale-[1.02]";
const escuro = `${botao} bg-foreground text-background`;
const contorno = `${botao} border border-foreground/25`;
const largura = "mx-auto max-w-7xl px-6 sm:px-10";
const titulo = "text-balance text-4xl font-semibold tracking-tight sm:text-6xl";

export default function AmostraPage() {
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-foreground/10 bg-background/90 backdrop-blur-md">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-10">
          <a href="#inicio" className="text-2xl sm:text-[1.7rem]">
            <Marca />
          </a>
          <div className="flex items-center gap-5 text-sm sm:gap-8">
            <a href="#servicos" className="hidden hover:underline md:block">Serviços</a>
            <a href="#como-funciona" className="hidden hover:underline md:block">Como funciona</a>
            <a href="#clientes" className="hidden hover:underline md:block">Clientes</a>
            <a href="#perguntas" className="hidden hover:underline md:block">Perguntas</a>
            <PageLink href="/clientes/" className="py-3 hover:underline">
              {/* No celular o nome inteiro quebra em duas linhas. */}
              <span className="sm:hidden">Entrar</span>
              <span className="hidden sm:inline">Área do cliente</span>
            </PageLink>
            <a
              href="#planos"
              className="inline-flex h-11 items-center rounded-full bg-foreground px-5 font-medium text-background"
            >
              Planos
            </a>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        <section id="inicio" className={`${largura} grid gap-12 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1fr_31rem] lg:items-center lg:gap-16 lg:pb-24`}>
          <div>
            <h1 className="text-[clamp(2.2rem,12.2vw,6.5rem)] font-semibold leading-[0.95] tracking-[-0.045em] lg:text-[clamp(4rem,7.2vw,6.75rem)]">
              <span className="block">Mande bruto.</span> <span className="block">Receba pronto.</span>
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted">
              Você manda a gravação, ou só textos e fotos, e recebe o vídeo
              pronto para publicar. Planos para igrejas a partir de R$&nbsp;250 por mês (1º&nbsp;mês: R$&nbsp;500);
              para criadores e empresas, a partir de R$&nbsp;640.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#planos" className={escuro}>Ver planos</a>
              <a href={linkWhatsapp("Olá! Vim pelo site e quero conversar sobre os meus vídeos.")} target="_blank" rel="noopener noreferrer" className={contorno}>Falar no WhatsApp</a>
            </div>
            <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted">
              {site.name}, editor e motion designer há mais de {site.yearsOfExperience} anos, dirige e revisa cada vídeo.
            </p>
          </div>
          {/* A mesma gravação dos dois lados, com a agulha do logo no corte. Trocar: demonstracao/abertura-*.mp4 e .webp (origem em demonstracoes/, fora de site/). */}
          <figure>
            <div className="relative grid grid-cols-2">
              <Trecho nome="abertura-bruto" descricao="Gravação original de uma palestra: plano aberto, horizontal e com a cor apagada" className="aspect-[9/16] rounded-l-[2rem]" />
              <Trecho nome="abertura-pronto" descricao="A mesma gravação editada: corte vertical fechado, cor corrigida e legenda" className="aspect-[9/16] rounded-r-[2rem]" />
              <svg viewBox="0 0 30 24" aria-hidden="true" className="absolute -top-3 left-1/2 w-7 -translate-x-1/2 fill-agulha">
                <path d="M4 0h22a4 4 0 0 1 4 4v8L17 24h-4L0 12V4a4 4 0 0 1 4-4Z" />
              </svg>
              <span aria-hidden="true" className="absolute -bottom-3 left-1/2 top-2 w-1 -translate-x-1/2 bg-agulha" />
            </div>
            <figcaption className="mt-5 grid grid-cols-2 text-base">
              <span className="text-muted">Como chegou</span>
              <span className="pl-4 font-medium">Como fica pronto</span>
              <span className="col-span-2 mt-1 text-xs text-muted">Demonstração feita com vídeo de banco de imagens.</span>
            </figcaption>
          </figure>
        </section>

        <section id="trabalhos" aria-label="Compilado de trabalhos" className="scroll-mt-16">
          <p className={`${largura} pb-4 text-sm text-muted`}>Trabalhos reais, em 30 segundos.</p>
          <ShowReel />
        </section>

        <Clientes />

        <section id="igrejas" className="bg-foreground text-background">
          <div className={`${largura} py-20 sm:py-28`}>
            <div className="mb-10 grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:items-end">
              <h2 className={titulo}>A mensagem continua depois do culto</h2>
              <p className="max-w-md text-base leading-relaxed text-background/75">
                O informativo vai para o telão no domingo. Os cortes da
                pregação vão para as redes durante a semana. Veja em 1 minuto e
                20 como fica.
              </p>
            </div>
            <ChurchFilm />
          </div>
        </section>

        <TiposDeEdicao />

        <section id="planos" className={`${largura} scroll-mt-16 py-20 sm:py-28`}>
          <PlanosPorPerfil />
        </section>

        <section id="como-funciona" className="scroll-mt-16 border-y border-foreground/10">
          <div className={`${largura} grid gap-12 py-20 sm:py-28 lg:grid-cols-2 lg:gap-20`}>
            <div>
              <h2 className={titulo}>Você acompanha tudo em um só lugar</h2>
              <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
                Cada cliente tem o seu portal. Prévias, pedidos de ajuste,
                aprovações e arquivos finais ficam ali, e não perdidos na
                conversa do WhatsApp.
              </p>
              <PageLink href="/clientes/" className={`mt-8 ${contorno}`}>Já sou cliente, entrar</PageLink>
              <ol className="mt-10 divide-y divide-foreground/15 border-y border-foreground/15">
              {passos.map((passo, i) => (
                <li key={passo.titulo} className="grid grid-cols-[2.5rem_1fr] py-7">
                  <span className="text-xl font-semibold">{i + 1}</span>
                  <div>
                    <h3 className="text-xl font-medium tracking-tight">{passo.titulo}</h3>
                    <p className="mt-2 text-base leading-relaxed text-muted">{passo.texto}</p>
                  </div>
                </li>
              ))}
              </ol>
            </div>
            <figure className="lg:sticky lg:top-28 lg:self-start">
              <Image
                src={`${basePath}/photos/portal-revisao.webp`}
                alt="Tela do portal: vídeo pausado em 3 segundos e o pedido “Cortar esta cena um segundo antes” escrito logo abaixo"
                width={1360}
                height={1184}
                className="h-auto w-full rounded-[2rem]"
              />
              <figcaption className="mt-3 text-sm text-muted">Tela real do portal, com um projeto de demonstração.</figcaption>
            </figure>
          </div>
        </section>

        <Caminhos />

        <Servicos />

        {depoimentos.length > 0 && (
        <section id="depoimentos" className="scroll-mt-16 border-t border-foreground/10">
          <div className={`${largura} py-20 sm:py-28`}>
            <h2 className={titulo}>O que os clientes dizem</h2>
            <ul className="mt-12 grid gap-12 md:grid-cols-2 lg:gap-20">
              {depoimentos.map((d, i) => (
                <li key={i}>
                  <figure>
                    <blockquote className="text-2xl font-medium leading-snug tracking-tight sm:text-3xl">
                      {d.texto ? (
                        `“${d.texto}”`
                      ) : (
                        <span className="block rounded-2xl border border-dashed border-foreground/50 p-6 text-muted">
                          “{d.exemplo}”
                          <span className="mt-4 block text-base font-normal tracking-normal">Texto de exemplo, para trocar pelo real.</span>
                        </span>
                      )}
                    </blockquote>
                    <figcaption className="mt-5">
                      <span className="block font-medium">{d.nome}</span>
                      <span className="block text-sm text-muted">{d.cargo}</span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
        )}

        <section id="perguntas" className="scroll-mt-16 border-t border-foreground/10">
          <div className={`${largura} grid gap-10 py-20 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20`}>
            <h2 className={titulo}>Antes de fechar</h2>
            <div className="divide-y divide-foreground/15 border-y border-foreground/15">
              {perguntas.filter((q) => q.r || emEdicao).map((q) => (
                <details key={q.p} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-medium tracking-tight [&::-webkit-details-marker]:hidden">
                    {q.p}
                    <span aria-hidden="true" className="text-2xl font-normal transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-xl pb-6 text-base leading-relaxed text-muted"><Valor v={q.r} rotulo="resposta a preencher" /></p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="contato" className="border-t border-foreground/10">
          <div className={`${largura} grid items-center gap-10 py-20 sm:py-28 md:grid-cols-[18rem_1fr] md:gap-16`}>
            <Image
              src={`${basePath}/photos/daniel-perfil.webp`}
              alt={`${site.name} na ilha de edição`}
              width={768}
              height={768}
              className="aspect-square w-full max-w-72 rounded-[2rem] object-cover"
            />
            <div>
              <h2 className={titulo}>Conte o que você precisa publicar</h2>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">
                {site.name} dirige cada projeto, com mais de {site.yearsOfExperience} anos de
                edição e motion design. Diga o tipo de vídeo e a frequência, e a
                equipe indica um plano ou faz um orçamento. Ainda não conhece o
                trabalho? Comece pelo pacote de 5 cortes, por R$&nbsp;450, sem mensalidade.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <a href={linkWhatsapp("Olá! Vim pelo site e quero conversar sobre um projeto.")} target="_blank" rel="noopener noreferrer" className={escuro}>
                  Falar no WhatsApp
                </a>
                <a href={linkWhatsapp("Olá! Ainda não sou cliente e quero começar pelo pacote de 5 cortes (R$ 450).")} target="_blank" rel="noopener noreferrer" className={contorno}>
                  Começar com 5 cortes
                </a>
                <a href={`mailto:${site.email}`} className="text-sm font-medium underline underline-offset-4">{site.email}</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
