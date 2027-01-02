import Image from "next/image";
import { linkWhatsapp } from "@/lib/igrejas";
import { videoUrl } from "@/lib/site";
import { Valor } from "./campo";
import { Trecho } from "./exemplos";
import { adicionais, caminhos, clientes, emEdicao, servicos, teste, type Tipo, tipos } from "./conteudo";

const largura = "mx-auto max-w-7xl px-6 sm:px-10";
const titulo = "text-balance text-4xl font-semibold tracking-tight sm:text-6xl";

export function Servicos() {
  return (
    <section id="servicos" className={`${largura} scroll-mt-16 py-20 sm:py-28`}>
      <h2 className={titulo}>Serviços avulsos</h2>
      <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted">
        Precisa de um vídeo só, sem mensalidade? Abra um grupo para ver o preço
        de cada trabalho e o que você recebe. Campanha e projeto maior têm
        orçamento fechado antes de começar.
      </p>
      {servicos.map((g) => (
        <details key={g.grupo} className="group mt-6 border-t border-foreground/20 first-of-type:mt-12">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 pt-6 text-2xl font-semibold tracking-tight sm:text-3xl [&::-webkit-details-marker]:hidden">
            {g.grupo}
            <span aria-hidden="true" className="text-3xl font-normal transition-transform group-open:rotate-45">+</span>
          </summary>
          <ul className="mt-6 divide-y divide-foreground/10">
            {g.itens.map((s) => (
              <li key={s.nome} className={`grid gap-4 py-6 sm:gap-7 ${s.capa || emEdicao ? "sm:grid-cols-[9rem_1fr] lg:grid-cols-[11rem_1fr_17rem]" : "lg:grid-cols-[1fr_17rem]"}`}>
                {s.capa ? (
                  <Image src={videoUrl(s.capa)} alt="" width={960} height={540} className="aspect-video w-full rounded-xl object-cover" />
                ) : emEdicao && (
                  <span className="hidden aspect-video items-center justify-center rounded-xl border border-dashed border-foreground/40 text-sm text-muted sm:flex">
                    exemplo
                  </span>
                )}
                <div>
                  <h3 className="text-xl font-medium tracking-tight">{s.nome}</h3>
                  <p className="mt-1.5 max-w-xl text-base leading-relaxed text-muted">{s.texto}</p>
                  <p className="mt-3 max-w-xl text-base leading-relaxed"><strong className="font-medium">Você recebe:</strong> {s.entrega}</p>
                  <p className="mt-2 text-sm text-muted">Para {s.publico.toLowerCase()}</p>
                </div>
                <dl className={`grid grid-cols-[6rem_1fr] content-start gap-y-2 text-sm lg:col-start-auto ${s.capa || emEdicao ? "sm:col-start-2" : ""}`}>
                  {s.tipo && (
                    <>
                      <dt className="text-muted">Tipo</dt>
                      <dd>{tipos[s.tipo].nome}</dd>
                    </>
                  )}
                  <dt className="text-muted">Preço</dt>
                  <dd><Valor v={s.preco} /></dd>
                  {(s.prazo || emEdicao) && (
                    <>
                      <dt className="text-muted">Prazo</dt>
                      <dd><Valor v={s.prazo} /></dd>
                    </>
                  )}
                </dl>
              </li>
            ))}
          </ul>
        </details>
      ))}
      <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h3 className="text-2xl font-semibold tracking-tight">Se precisar de algo a mais</h3>
          <dl className="mt-5">
            {adicionais.filter((a) => a.valor || emEdicao).map((a) => (
              <div key={a.nome} className="flex items-baseline justify-between gap-6 py-2.5">
                <dt>{a.nome}</dt>
                <dd className="whitespace-nowrap"><Valor v={a.valor} /></dd>
              </div>
            ))}
          </dl>
        </div>
        {(teste || emEdicao) && (
        <div className="self-start rounded-[2rem] bg-foreground p-7 text-background sm:p-9">
          <h3 className="text-2xl font-semibold tracking-tight">Ainda não conhece nosso trabalho?</h3>
          <p className="mt-4 text-base leading-relaxed">
            <Valor v={teste} rotulo="Condição para o primeiro vídeo: teste, desconto ou garantia, a definir" />
          </p>
          <a
            href={linkWhatsapp("Olá! Ainda não sou cliente e quero começar pelo pacote de 5 cortes (R$ 450).")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex min-h-12 items-center rounded-full bg-background px-7 py-3 text-sm font-medium text-foreground transition-transform hover:scale-[1.02]"
          >
            Quero o pacote de 5 cortes
          </a>
        </div>
        )}
      </div>
    </section>
  );
}

export function Clientes() {
  return (
    <section id="clientes" className={`${largura} scroll-mt-16 py-20 sm:py-28`}>
      <h2 className={titulo}>Quem já edita com a gente</h2>
      <ul className="mt-12 divide-y divide-foreground/15 border-y border-foreground/15">
        {clientes.map((c) => (
          <li key={c.nome} className="grid gap-x-10 gap-y-3 py-7 md:grid-cols-2 md:items-baseline">
            <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              <a href={c.link} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">{c.nome}</a>
            </h3>
            <div className="text-base leading-relaxed">
              <p>{c.trabalho}</p>
              <p className="text-muted">{c.quem}</p>
              {c.numero && <p className="mt-2 font-medium">{c.numero}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function TiposDeEdicao() {
  return (
    <section id="tipos" className="scroll-mt-16 border-t border-foreground/10">
      <div className={`${largura} py-20 sm:py-28`}>
        <h2 className={titulo}>Que tipo de edição você vai receber</h2>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted">
          São quatro, e cada plano diz qual usa em cada vídeo. Se quiser um vídeo
          do plano em outro tipo, avisamos a diferença de preço antes de começar.
          Demonstrações feitas com vídeos de banco de imagens. As duas primeiras
          usam a mesma gravação; nas duas últimas, toque em Ouvir.
        </p>
        {/* No celular os cartões rolam de lado: este índice mostra que são quatro e leva a cada um. */}
        <nav aria-label="Tipos de edição" className="mt-8 flex flex-wrap gap-2 md:hidden">
          {(Object.entries(tipos) as [Tipo, (typeof tipos)[Tipo]][]).map(([id, t]) => (
            <a key={id} href={`#tipo-${id}`} className="inline-flex min-h-11 items-center rounded-full border border-foreground/30 px-4 text-sm font-medium capitalize">
              {t.nome.replace("Edição com ", "").replace(" com locução", "")}
            </a>
          ))}
        </nav>
        <ul className="-mx-6 mt-6 flex snap-x md:mt-12 scroll-px-6 gap-6 overflow-x-auto px-6 pb-4 md:mx-0 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-12 md:overflow-visible md:px-0 lg:grid-cols-4">
          {(Object.entries(tipos) as [Tipo, (typeof tipos)[Tipo]][]).map(([id, t]) => (
            <li key={t.nome} id={`tipo-${id}`} className="w-[78%] shrink-0 snap-start scroll-mt-24 md:w-auto border-t-2 border-foreground pt-5">
              {/* No celular as etiquetas ficam ao lado do vídeo, para o cartão não crescer. */}
              <div className="mb-5 flex gap-3 md:block">
                <Trecho nome={`tipo-${id}`} descricao={`Demonstração de um vídeo do tipo ${t.nome}`} som={t.som} className="aspect-[9/16] w-[66%] shrink-0 rounded-xl md:mb-4 md:w-full" />
                <ul aria-label="O que aparece neste vídeo" className="flex flex-col items-start gap-1.5 md:flex-row md:flex-wrap">
                  {t.etiquetas.map((e) => (
                    <li key={e} className="rounded-full border border-foreground/30 px-2.5 py-1 text-xs font-medium uppercase tracking-wider">{e}</li>
                  ))}
                </ul>
              </div>
              <h3 className="text-2xl font-semibold tracking-tight">{t.nome}</h3>
              <p className="mt-2 text-base leading-relaxed text-muted">{t.resumo}</p>
              <p className="mt-3 text-sm leading-relaxed md:text-base"><strong className="font-medium">E também:</strong> {t.tem}</p>
              <p className="mt-2 text-sm leading-relaxed md:text-base"><strong className="font-medium">Não tem:</strong> {t.naoTem}</p>
              <p className="mt-3 text-sm text-muted">{t.preco}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Caminhos() {
  return (
    <section id="comparar" className="scroll-mt-16 border-t border-foreground/10">
      <div className={`${largura} py-20 sm:py-28`}>
        <h2 className={titulo}>Três jeitos de ter vídeo toda semana</h2>
        <p className="mt-6 text-sm text-muted md:hidden">Arraste a tabela para o lado para comparar com as outras duas opções.</p>
        <div className="mt-6 overflow-x-auto sm:mt-10" tabIndex={0} role="region" aria-label="Comparação entre editar sozinho, contratar e deixar com a equipe">
          <table className="w-full min-w-[46rem] text-left text-base">
            <thead>
              <tr className="align-bottom">
                <td />
                {/* A nossa coluna vem primeiro: no celular é a que aparece sem arrastar. */}
                <th scope="col" className="rounded-t-2xl bg-foreground p-4 font-semibold text-background">Deixar com a gente</th>
                <th scope="col" className="p-4 font-medium">Editar você mesmo</th>
                <th scope="col" className="p-4 font-medium">Contratar um editor</th>
              </tr>
            </thead>
            <tbody>
              {caminhos.map((c) => (
                <tr key={c.item} className="border-b border-foreground/10 align-top">
                  <th scope="row" className="w-40 py-4 pr-4 font-medium">{c.item}</th>
                  <td className="bg-foreground p-4 text-background">{c.valores[2]}</td>
                  <td className="p-4 text-muted">{c.valores[0]}</td>
                  <td className="p-4 text-muted">{c.valores[1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
