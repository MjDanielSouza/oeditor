// PRÉVIA LOCAL da nova página inicial (modelo: inicial do Envato). Não publicar: aprovada, vira app/page.tsx e esta pasta sai.
import type { Metadata } from "next";
import { Marca } from "@/components/marca";
import { PageLink } from "@/components/page-link";
import { Trecho } from "../amostra/exemplos";
import { BarraDoPlayer } from "./player";
import { Trilha } from "./trilha";

export const metadata: Metadata = {
  title: "O editor | Prévia da nova página inicial",
  robots: { index: false, follow: false },
};

export default function NovaInicial() {
  return (
    // Tela escura, como a referência: os tokens são trocados aqui dentro, então bg-background e text-foreground continuam valendo.
    <div className="bg-background text-foreground [--background:#171716] [--foreground:#fffaf2] [--muted:#b5afa3]">
      <div className="flex min-h-svh flex-col">
      <header className="relative z-20">
        <nav className="mx-auto flex max-w-[100rem] items-center justify-between gap-4 px-5 py-5 sm:px-10">
          <PageLink href="/nova/" className="text-2xl sm:text-[1.7rem]">
            <Marca />
          </PageLink>
          <div className="flex items-center gap-5 text-sm sm:gap-9">
            <PageLink href="/amostra/#como-funciona" className="hidden hover:underline md:block">Como funciona</PageLink>
            <PageLink href="/amostra/#planos" className="py-3 hover:underline">Preços</PageLink>
            {/* Um só botão vermelho na tela, o do meio. Aqui em cima, entrar é contorno. */}
            <PageLink href="/clientes/" className="inline-flex h-11 items-center rounded-full border border-foreground/40 px-5 font-medium hover:border-foreground">Entrar</PageLink>
          </div>
        </nav>
      </header>

      <main className="relative flex flex-1 items-start overflow-hidden landscape:items-center">
        {/* Vídeo de fundo: mural dos trabalhos, já com a área do texto escura. Tela deitada usa o vídeo deitado; em pé, o vídeo em pé. Feito em showreel/src/fundo.tsx. */}
        <div aria-hidden="true">
          {/* O Trecho traz "relative" próprio; quem ocupa a tela é a caixa de fora. */}
          <div className="absolute inset-0 hidden landscape:block [&_video]:object-left">
            <Trecho nome="inicio-fundo" descricao="" className="h-full w-full !bg-transparent" />
          </div>
          <div className="absolute inset-0 landscape:hidden">
            <Trecho nome="inicio-fundo-celular" descricao="" className="h-full w-full !bg-transparent" />
          </div>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[100rem] px-5 py-8 portrait:bg-background/80 sm:px-10 sm:py-12">
          {/* Em pé, o mural passa por trás do texto, apagado por esta camada escura, e abre logo abaixo dele, em qualquer altura de tela. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-full h-28 bg-gradient-to-b from-background/80 to-transparent landscape:hidden" />
          <div className="landscape:max-w-[46%]">
          <h1 className="text-[clamp(2.7rem,12vw,6.5rem)] font-bold leading-[0.98] tracking-[-0.04em] landscape:text-[clamp(2.1rem,min(5.6vw,10.5vh),6.5rem)]">
            O seu conteúdo merece um{" "}
            <span className="relative inline-block pb-[0.38em]">
              editor
              <Trilha />
            </span>
          </h1>
          <p className="mt-8 max-w-md text-pretty text-lg font-medium leading-relaxed sm:mt-10 sm:text-xl">
            Mande a gravação, ou só o texto e as fotos. Edição de vídeo profissional, no prazo, sem dor de cabeça.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
            <PageLink
              href="/amostra/#planos"
              className="inline-flex min-h-14 items-center justify-center rounded-full bg-agulha px-9 py-3 font-semibold text-white transition-transform hover:scale-[1.02]"
            >
              Escolha seu plano
            </PageLink>
          </div>
          </div>
        </div>
      </main>
      </div>

      <section id="redes" className="mx-auto max-w-[100rem] px-5 py-20 sm:px-10 sm:py-28">
        <h2 className="max-w-3xl text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl">Por que nossos clientes escolhem O editor</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
          O vídeo chega pronto para publicar onde o seu público está: Instagram, TikTok e YouTube, em vídeo curto ou longo.
        </p>

        {/* No celular, as três publicações ficam numa fila que desliza para o lado. */}
        <div className="-mx-5 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:mx-0 sm:grid sm:max-w-5xl sm:grid-cols-3 sm:items-start sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:gap-8">
          {publicacoes.map((p) => (
            <Publicacao key={p.rede} {...p} />
          ))}
        </div>

        {/* Vídeo longo no YouTube, também de exemplo: o serviço não é só vídeo curto. */}
        <figure className="mt-6 grid gap-5 sm:max-w-5xl sm:grid-cols-[3fr_2fr] sm:items-center sm:gap-8 lg:mt-8">
          <div className="overflow-hidden rounded-[2rem] border border-foreground/15 bg-foreground/[0.06]">
            <p className="px-4 py-3 text-sm font-semibold">YouTube <span className="font-normal text-muted">· Vídeo longo</span></p>
            <Trecho nome="tipo-longo" descricao="Exemplo de vídeo longo publicado no YouTube" className="aspect-video" />
            {/* A barra fica abaixo do vídeo, para não cobrir a tarja de capítulo que já vem nele. */}
            <BarraDoPlayer />
          </div>
          <figcaption>
            <p className="text-xl font-bold leading-snug tracking-[-0.01em] sm:text-2xl">Do forno ao balcão: um dia na padaria</p>
            <p className="mt-2 text-sm text-muted">Forno da Vila · 3,2 mil visualizações · há 2 dias</p>
            <p className="mt-4 leading-relaxed text-muted">Aula, culto, entrevista, institucional: o vídeo longo também sai editado, com abertura, cortes e trilha.</p>
          </figcaption>
        </figure>

        <p className="mt-5 text-sm text-muted">Exemplos ilustrativos: perfis e números criados para você imaginar o seu conteúdo publicado.</p>

        <div className="mt-16 grid gap-10 sm:mt-24 sm:grid-cols-3 lg:gap-16">
          {motivos.map(([titulo, texto]) => (
            <div key={titulo}>
              <h3 className="text-2xl font-bold tracking-[-0.02em]">{titulo}</h3>
              <p className="mt-3 leading-relaxed text-muted">{texto}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// Publicações SIMULADAS: vídeos de demonstração, perfis inventados e números de exemplo. Nada aqui é de cliente real.
const publicacoes = [
  { rede: "Instagram", formato: "Reels", nome: "tipo-animacao", perfil: "nossaigreja", legenda: "Sábado tem encontro de jovens. Chama a galera!", vistas: "12,4 mil", curtidas: "1.208", comentarios: "86" },
  { rede: "TikTok", formato: "Para você", nome: "tipo-arte", perfil: "seucanal", legenda: "3 coisas que eu faria diferente se começasse hoje.", vistas: "48,9 mil", curtidas: "5.312", comentarios: "241" },
  { rede: "YouTube", formato: "Shorts", nome: "tipo-narracao", perfil: "fornodavila", legenda: "Farinha, água, sal e tempo: o pão de todo dia.", vistas: "8,7 mil", curtidas: "640", comentarios: "37" },
];

const motivos = [
  ["Você manda, a gente edita", "A gravação do celular, ou só o texto e as fotos. O resto é com a gente."],
  ["Você aprova antes", "Assiste à prévia no portal do cliente, pede ajuste se quiser e aprova."],
  ["Pronto para cada rede", "Vertical e com legenda para Reels, TikTok e Shorts. Deitado para os vídeos longos do YouTube."],
];

function Publicacao({ rede, formato, nome, perfil, legenda, vistas, curtidas, comentarios }: (typeof publicacoes)[number]) {
  const icone = "h-7 w-7 fill-none stroke-current";
  return (
    // Nome da rede em cima e perfil embaixo ficam fora do vídeo: a legenda que já vem no vídeo não encosta em nada.
    <figure className="flex w-[72vw] max-w-sm flex-none snap-center flex-col overflow-hidden rounded-[2rem] border border-foreground/15 bg-foreground/[0.06] sm:w-auto sm:max-w-none">
      <p className="px-4 py-3 text-sm font-semibold">{rede} <span className="font-normal text-muted">· {formato}</span></p>
      <div className="relative aspect-[9/16] text-white">
        <Trecho nome={nome} descricao={`Exemplo de publicação no ${rede}`} className="absolute inset-0" />
        <div aria-hidden="true" className="absolute bottom-4 right-3 flex flex-col items-center gap-4 text-xs font-semibold [filter:drop-shadow(0_1px_3px_rgb(0_0_0/0.7))]">
          <span className="flex flex-col items-center gap-1">
            <svg viewBox="0 0 24 24" className={icone} strokeWidth="2" strokeLinejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.600-7 10-7 10Z" /></svg>
            {curtidas}
          </span>
          <span className="flex flex-col items-center gap-1">
            <svg viewBox="0 0 24 24" className={icone} strokeWidth="2" strokeLinejoin="round"><path d="M20 12a8 8 0 0 1-11.800 7L4 20l1.100-4A8 8 0 1 1 20 12Z" /></svg>
            {comentarios}
          </span>
          <svg viewBox="0 0 24 24" className={icone} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m4 12 16-7-6 15-2.500-6L4 12Z" /></svg>
        </div>
      </div>
      <figcaption className="px-4 py-4">
        <p className="font-semibold">@{perfil}</p>
        <p className="mt-1 text-sm leading-snug">{legenda}</p>
        <p className="mt-2 text-xs text-muted">{vistas} visualizações</p>
      </figcaption>
    </figure>
  );
}
