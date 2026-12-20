import type { Metadata } from "next";
import { PageLink } from "@/components/page-link";
import { ChurchFilm } from "@/components/church-film";
import { Footer } from "@/components/footer";
import { informacoes, linkWhatsapp, planos } from "@/lib/igrejas";
import { basePath, site } from "@/lib/site";

const titulo = "Planos de edição de vídeo e design para igrejas | Daniel Souza";
const descricao =
  "Edição de vídeo, design e locução profissional para avisos, cortes da mensagem e eventos. Planos mensais a partir de R$ 250.";

export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  openGraph: {
    title: titulo,
    description: descricao,
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: `${basePath}/photos/igrejas-compartilhar.jpg`,
        width: 1200,
        height: 630,
        alt: "Filme da edição de vídeo para igrejas",
      },
    ],
  },
};

const conversaGeral = linkWhatsapp(
  "Olá, Daniel! Vi os planos para igrejas no site e quero saber mais.",
);

const botao =
  "inline-flex h-12 items-center justify-center rounded-full px-7 text-sm font-medium transition-transform hover:scale-[1.02]";

export default function IgrejasPage() {
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-foreground/10 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-10">
          <PageLink
            href="/"
            className="text-sm font-semibold tracking-tight sm:text-base"
          >
            {site.name}
            <span className="text-muted">.</span>
          </PageLink>
          <a
            href="#planos"
            className="inline-flex h-9 items-center rounded-full border border-foreground/20 px-4 text-xs font-medium transition-colors hover:border-foreground"
          >
            Ver planos
          </a>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-6 pb-16 pt-14 sm:px-10 sm:pb-20 sm:pt-20">
          <h1 className="max-w-4xl text-4xl font-semibold leading-[1.02] tracking-tight sm:text-6xl">
            Comunicação profissional para sua igreja, toda semana e sem dor de
            cabeça
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Edição de vídeo, design e locução profissional para avisos, cortes
            da mensagem e eventos. Você envia o material, nós entregamos pronto
            para o telão e as redes sociais.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#planos" className={`${botao} bg-foreground text-background`}>
              Quero conhecer os pacotes
            </a>
            <a
              href={conversaGeral}
              target="_blank"
              rel="noopener noreferrer"
              className={`${botao} border border-foreground/20`}
            >
              Falar no WhatsApp
            </a>
          </div>
          <div className="mt-12">
            <ChurchFilm />
          </div>
        </section>

        <section
          id="planos"
          className="scroll-mt-16 border-t border-foreground/10"
        >
          <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 sm:py-24">
            <h2 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
              Planos mensais de edição e design para igrejas
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
              Escolha o formato ideal para a rotina da sua igreja e mantenha sua
              comunicação sempre em dia.
            </p>

            <ul className="mt-12 grid gap-6 lg:grid-cols-3">
              {planos.map((plano) => (
                <li
                  key={plano.nome}
                  className="flex flex-col rounded-[2rem] border border-foreground/15 p-7 sm:p-8"
                >
                  <h3 className="text-xl font-semibold tracking-tight">
                    Plano {plano.nome}
                  </h3>
                  <p className="mt-4">
                    <span className="text-5xl font-semibold tracking-tight">
                      {plano.preco}
                    </span>
                    <span className="ml-1.5 text-base text-muted">/mês</span>
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    {plano.para}
                  </p>
                  <ul className="mt-6 flex-1 divide-y divide-foreground/10 border-y border-foreground/10">
                    {plano.itens.map((item) => (
                      <li key={item} className="py-3.5 text-[15px] leading-snug">
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 text-sm leading-relaxed">
                    <p className="font-semibold">{plano.primeiroMes}</p>
                    <p className="mt-1 text-muted">{plano.detalhePrimeiroMes}</p>
                  </div>
                  <a
                    href={linkWhatsapp(
                      `Olá, Daniel! Tenho interesse no Plano ${plano.nome} (${plano.preco}/mês) para a minha igreja.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${botao} mt-7 w-full bg-foreground text-background`}
                  >
                    Quero o Plano {plano.nome}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-foreground text-background">
          <div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 sm:px-10 sm:py-20 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-20">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Projetos sob demanda
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-background/75">
                Vídeos institucionais com a história da igreja, lançamentos de
                campanha, chamadas avulsas para YouTube e redes sociais,
                videoaulas e outros projetos personalizados. O orçamento é à
                parte, conforme o roteiro e o prazo.
              </p>
            </div>
            <a
              href={linkWhatsapp(
                "Olá, Daniel! Quero um orçamento de projeto sob demanda para a minha igreja.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={`${botao} justify-self-start bg-background text-foreground`}
            >
              Falar no WhatsApp
            </a>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-16 sm:px-10 sm:py-24">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Como funciona
          </h2>
          <dl className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
            {informacoes.map((info) => (
              <div key={info.titulo} className="border-t border-foreground/15 pt-5">
                <dt className="text-lg font-medium tracking-tight">
                  {info.titulo}
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted">
                  {info.texto}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href={conversaGeral}
              target="_blank"
              rel="noopener noreferrer"
              className={`${botao} bg-foreground text-background`}
            >
              Falar no WhatsApp
            </a>
            <p className="text-sm text-muted">
              Em dúvida entre os planos? Conte como é a rotina da sua igreja.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
