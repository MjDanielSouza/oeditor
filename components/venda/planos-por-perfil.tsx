"use client";

import { useState } from "react";
import { PageLink } from "@/components/page-link";
import { Valor } from "./campo";
import { comparativo, emEdicao, type Tipo, tipos } from "./conteudo";
import { linkWhatsapp, planos as planosIgreja } from "@/lib/igrejas";

type Pacote = {
  nome: string;
  selo?: "Básico" | "Premium";
  para: string;
  preco: string;
  primeiroMes?: string;
  /** O que a diferença do 1º mês paga. Vem de lib/igrejas.ts, igual à página /igrejas/. */
  detalhePrimeiroMes?: string;
  /** Total de arquivos no mês e como isso se divide: a resposta a "o que eu recebo?". */
  total: string;
  ritmo: string;
  /** Todo vídeo leva o seu tipo de edição: [texto, tipo]. Só texto quando não é vídeo. */
  itens: (string | [string, Tipo])[];
};

type Perfil = {
  id: string;
  aba: string;
  mensagem: string;
  intro: string;
  /** Vídeos por mês do primeiro plano, usados na conta de horas. Sem ele, a conta não aparece. */
  videosBasico?: number;
  pacotes: Pacote[];
  contrato: { manda: string; fazemos: string; recebe: string; fora: string };
  sobMedida: string[];
};

// Textos novos só da amostra: a página /igrejas/ continua com os de lib/igrejas.ts.
const igreja: Record<string, Pick<Pacote, "para" | "selo" | "total" | "ritmo" | "itens">> = {
  Informativo: {
    selo: "Básico",
    para: "O aviso que passava batido no microfone vira um vídeo que a igreja assiste.",
    total: "4 a 5 vídeos",
    ritmo: "1 informativo por semana",
    itens: [
      ["4 a 5 informativos por mês, com 3 a 4 avisos cada", "animacao"],
      "Montados sobre o pacote gráfico da sua igreja",
      "Textos e fotos seus, ou imagens de banco",
    ],
  },
  Conexão: {
    para: "Quem faltou no domingo vê a mensagem durante a semana. Quem foi tem o que compartilhar.",
    total: "9 a 10 vídeos",
    ritmo: "1 informativo e 1 corte por semana, mais 1 resumo de evento",
    itens: [
      ["4 a 5 informativos por mês, com 3 a 4 avisos cada", "animacao"],
      ["4 cortes verticais da mensagem", "legenda"],
      ["1 resumo de evento", "arte"],
    ],
  },
  Master: {
    selo: "Premium",
    para: "Para o mês que tem retiro, conferência ou campanha além dos avisos de sempre.",
    total: "11 a 12 vídeos",
    ritmo: "1 informativo e 1 corte por semana, mais 3 produções no mês",
    itens: [
      ["4 a 5 informativos por mês, com 3 a 4 avisos cada", "animacao"],
      ["4 cortes verticais da mensagem", "legenda"],
      ["1 resumo de evento", "arte"],
      ["1 edição especial de até 5 minutos", "arte"],
      ["1 chamada de evento para as redes", "animacao"],
    ],
  },
};

// Criadores e empresas: preços aprovados pelo Daniel em 01/01/2027; falta confirmar os limites de cada entrega.
const perfis: Perfil[] = [
  {
    id: "igrejas",
    aba: "Igrejas",
    mensagem: "para a minha igreja",
    intro: "O aviso de domingo precisa ficar pronto antes de domingo, mesmo quando a equipe é pequena.",
    videosBasico: 4,
    pacotes: planosIgreja.map((p) => ({ ...p, ...igreja[p.nome] })),
    contrato: {
      manda: "Os avisos da semana em texto, fotos e vídeos do celular e a gravação da mensagem.",
      fazemos: "Arte dos avisos, locução, escolha e corte dos trechos da mensagem, legenda e trilha.",
      recebe: "Informativo pronto para o telão, no calendário da semana. Nos planos Conexão e Master, também cortes verticais para Reels e Shorts, em 3 dias úteis.",
      fora: "Gravação no local, apresentador e publicação nas redes.",
    },
    sobMedida: [
      "Vídeo com a história da igreja",
      "Lançamento de campanha",
      "Chamada avulsa para YouTube e redes",
      "Videoaula e treinamento",
    ],
  },
  {
    id: "criadores",
    aba: "Criadores",
    mensagem: "para os meus vídeos",
    intro: "Para influenciadores, canais, podcasts, professores e profissionais que gravam o próprio conteúdo. O seu público segue você pelo que você sabe, não pelas horas que passou editando.",
    videosBasico: 8,
    pacotes: [
      {
        nome: "Cortes",
        selo: "Básico",
        para: "Dois vídeos por semana no ar, mesmo na semana em que só deu tempo de gravar.",
        preco: "R$ 640",
        primeiroMes: "R$ 80 por vídeo",
        total: "8 vídeos",
        ritmo: "2 cortes por semana",
        itens: [["8 cortes verticais de até 60 segundos", "legenda"], "Trechos escolhidos da sua gravação", "Capa de cada corte", "Se preferir, troque por edição com narração: R$ 40 a mais por vídeo"],
      },
      {
        nome: "Canal",
        para: "Uma gravação por semana rende o vídeo do YouTube e os cortes que levam gente até ele.",
        preco: "R$ 1.990",
        total: "12 vídeos e 4 miniaturas",
        ritmo: "1 vídeo longo e 2 cortes por semana",
        itens: [["4 vídeos longos de até 10 minutos", "arte"], ["8 cortes verticais de até 60 segundos, com capa", "legenda"], "Miniatura de cada vídeo longo"],
      },
      {
        nome: "Criador",
        selo: "Premium",
        para: "O canal ganha cara própria, e o vídeo do patrocinador sai no mesmo padrão.",
        preco: "R$ 3.490",
        total: "17 vídeos e 4 miniaturas",
        ritmo: "1 vídeo longo e 3 cortes por semana, mais 1 publicidade",
        itens: [
          ["4 vídeos longos de até 20 minutos", "arte"],
          ["12 cortes verticais de até 60 segundos, com capa", "legenda"],
          ["1 vídeo de publicidade de até 60 segundos", "arte"],
          "Miniatura de cada vídeo longo",
          "Vinheta e pacote gráfico do canal, criados no 1º mês",
        ],
      },
    ],
    contrato: {
      manda: "A gravação como saiu do celular ou da câmera, e um vídeo de referência, se tiver.",
      fazemos: "Escolha dos trechos, corte, som, cor e trilha. Legenda nos cortes, e títulos animados e imagens de apoio nos vídeos longos.",
      recebe: "Cada vídeo pronto para publicar, no formato da rede, com a capa ou a miniatura. Primeira versão em 3 dias úteis para cortes e 5 para vídeos longos.",
      fora: "Locução, roteiro, gravação e publicação. Publicar no canal custa R$ 40 por vídeo.",
    },
    sobMedida: ["Vídeo com a sua narração", "Vinheta e identidade do canal", "Vídeo de lançamento", "Edição de curso ou podcast", "Media kit em vídeo"],
  },
  {
    id: "empresas",
    aba: "Empresas",
    mensagem: "para a minha empresa",
    intro: "O vídeo do produto tem que sair junto com a campanha, não duas semanas depois.",
    videosBasico: 8,
    pacotes: [
      {
        nome: "Presença",
        selo: "Básico",
        para: "Quem procura a sua empresa antes de comprar encontra vídeo desta semana, não do ano passado.",
        preco: "R$ 640",
        total: "8 vídeos",
        ritmo: "2 vídeos curtos por semana",
        itens: [["8 vídeos curtos de até 60 segundos", "legenda"], "Feitos com o que a sua equipe grava", "Logo e cores da empresa na tela", "Capa de cada vídeo"],
      },
      {
        nome: "Campanha",
        para: "As redes seguem em dia e a oferta do mês ganha um anúncio próprio.",
        preco: "R$ 1.090",
        total: "9 vídeos",
        ritmo: "2 vídeos curtos por semana, mais 1 anúncio",
        itens: [
          ["8 vídeos curtos de até 60 segundos, com capa", "legenda"],
          ["1 anúncio de 30 segundos", "animacao"],
          "Anúncio em 3 versões: vertical, quadrada e horizontal",
        ],
      },
      {
        nome: "Marca",
        selo: "Premium",
        para: "Rede social, anúncio e institucional com a mesma identidade, sem explicar a marca a cada fornecedor.",
        preco: "R$ 2.190",
        total: "15 vídeos",
        ritmo: "3 vídeos curtos por semana, mais 2 anúncios e 1 institucional",
        itens: [
          ["12 vídeos curtos de até 60 segundos, com capa", "legenda"],
          ["2 anúncios de 30 segundos, em 3 versões cada", "animacao"],
          ["1 vídeo institucional ou de produto de até 2 minutos", "animacao"],
          "Pacote gráfico animado da marca, criado no 1º mês",
        ],
      },
    ],
    contrato: {
      manda: "Logo, fotos e vídeos do produto ou do serviço, e a oferta ou o assunto do mês.",
      fazemos: "Corte, som, cor e legenda do que você gravou. No anúncio, escrevemos o texto, criamos a animação e colocamos a locução.",
      recebe: "Vídeos prontos para as redes e anúncios na medida de cada espaço. Primeira versão em 3 dias úteis; o institucional do plano Marca tem prazo combinado.",
      fora: "Gravação, atores, publicação e gestão ou verba dos anúncios.",
    },
    sobMedida: ["Comercial para TV e internet", "Vídeo institucional", "Animação de logo e vinheta", "Treinamento e evento"],
  },
  {
    id: "podcasts",
    aba: "Podcasts e aulas",
    mensagem: "para o meu podcast",
    intro: "Uma hora de conversa boa se perde quando só existe inteira. O episódio fica para quem já acompanha, e os cortes trazem quem ainda não conhece.",
    pacotes: [
      {
        nome: "Episódio",
        selo: "Básico",
        para: "Para o programa quinzenal que precisa ir ao ar no dia certo.",
        preco: "R$ 690",
        primeiroMes: "R$ 345 por episódio",
        total: "2 episódios",
        ritmo: "1 a cada quinzena",
        itens: [["2 episódios de até 1 hora", "arte"], "Troca entre até 3 câmeras", "Som tratado, abertura e nome dos convidados na tela"],
      },
      {
        nome: "Temporada",
        para: "Cada episódio sai com os cortes que vão chamar para ele.",
        preco: "R$ 1.790",
        total: "4 episódios e 8 cortes",
        ritmo: "1 episódio e 2 cortes por semana",
        itens: [["4 episódios de até 1 hora, com até 3 câmeras", "arte"], ["8 cortes verticais de até 60 segundos, com capa", "legenda"], "Som tratado, abertura e nome dos convidados na tela"],
      },
      {
        nome: "Programa",
        selo: "Premium",
        para: "Identidade de programa de TV e presença nas redes quase todo dia útil.",
        preco: "R$ 2.690",
        total: "4 episódios e 16 cortes",
        ritmo: "1 episódio e 4 cortes por semana",
        itens: [["4 episódios de até 1 hora, com até 3 câmeras", "arte"], ["16 cortes verticais de até 60 segundos, com capa", "legenda"], "Miniatura de cada episódio", "Vinheta e pacote gráfico do programa, criados no 1º mês"],
      },
    ],
    contrato: {
      manda: "O arquivo de cada câmera, o áudio separado, se houver, e o nome dos convidados.",
      fazemos: "Sincronia e troca de câmeras, limpeza do som, abertura, nomes na tela e escolha dos cortes.",
      recebe: "Episódio pronto para YouTube e cortes prontos para as redes. Primeira versão em 5 dias úteis, e a dos cortes em 3.",
      fora: "Imagens de apoio, gravação, estúdio, pauta e publicação. Publicar no canal custa R$ 40 por vídeo.",
    },
    sobMedida: ["Curso gravado, a partir de R$ 390 por aula", "Webinar ou palestra", "Abertura de programa", "Episódio com mais de 1 hora"],
  },
  {
    id: "agencias",
    aba: "Agências",
    mensagem: "para a minha agência",
    intro: "Aceite o cliente que pede vídeo sem contratar mais um editor. O vídeo sai com a marca da sua agência, e o contato com o cliente continua sendo seu.",
    pacotes: [
      {
        nome: "Apoio",
        selo: "Básico",
        para: "Para cobrir um ou dois clientes que pedem vídeo.",
        preco: "R$ 900",
        primeiroMes: "R$ 75 por vídeo",
        total: "12 vídeos",
        ritmo: "3 por semana",
        itens: [["12 vídeos verticais de até 60 segundos", "legenda"], "Divida entre os clientes que quiser", "Entrega sem a nossa marca"],
      },
      {
        nome: "Fluxo",
        para: "Para a agência que já vende vídeo todo mês.",
        preco: "R$ 1.680",
        primeiroMes: "R$ 70 por vídeo",
        total: "24 vídeos",
        ritmo: "6 por semana",
        itens: [["24 vídeos verticais de até 60 segundos", "legenda"], "Um padrão visual guardado para cada cliente", "Entrega sem a nossa marca"],
      },
      {
        nome: "Volume",
        selo: "Premium",
        para: "Para tirar a edição inteira da mesa da sua equipe.",
        preco: "Sob consulta",
        primeiroMes: "Conforme o volume e o prazo",
        total: "A partir de 40 vídeos",
        ritmo: "Em lotes semanais",
        itens: [["Vídeos verticais de até 60 segundos", "legenda"], "Um padrão visual guardado para cada cliente", "Calendário do mês combinado antes", "Entrega sem a nossa marca"],
      },
    ],
    contrato: {
      manda: "O material, a identidade de cada cliente e o pedido já aprovado por ele.",
      fazemos: "Corte, som, cor e legenda da gravação do seu cliente, com o logo e as cores dele.",
      recebe: "Vídeos sem a nossa assinatura, prontos para você apresentar. Primeira versão em 3 dias úteis.",
      fora: "Motion design e locução, orçados à parte. Atendimento ao cliente final, roteiro, gravação e publicação.",
    },
    sobMedida: ["Animação de logo e vinheta", "Comercial com locução", "Vídeo longo e podcast", "Campanha com várias peças"],
  },
];

const botao =
  "inline-flex min-h-12 items-center justify-center rounded-full px-7 py-3 text-center text-sm font-medium transition-transform hover:scale-[1.02]";
const ligacao = "font-medium text-foreground underline underline-offset-4";

/** A conta usa o tempo que a própria pessoa informa: nenhum número de economia é prometido. */
function ContaDeHoras({ videos, pacote }: { videos: number; pacote: Pacote }) {
  const [horas, setHoras] = useState(3);
  const total = horas * videos;
  const porHora = Math.round(Number(pacote.preco.replace(/\D/g, "")) / total);
  return (
    <div className="mt-14 grid gap-8 rounded-[2rem] bg-foreground p-7 text-background sm:p-10 lg:grid-cols-2 lg:gap-16">
      <div>
        <h3 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Quanto custa editar você mesmo?</h3>
        <label htmlFor="horas" className="mt-7 block text-base leading-relaxed">
          Horas que você leva em um vídeo: <strong>{horas}</strong>
        </label>
        <input
          id="horas"
          type="range"
          min={1}
          max={8}
          value={horas}
          onChange={(e) => setHoras(Number(e.target.value))}
          className="mt-3 h-11 w-full cursor-pointer accent-background"
        />
      </div>
      <p className="self-end text-xl leading-relaxed sm:text-2xl" aria-live="polite">
        {videos} vídeos no mês tomam <strong>{total} horas</strong> suas. No Plano {pacote.nome}, essas horas voltam para
        você por {pacote.preco}, ou <strong>R$ {porHora} cada uma</strong>.
      </p>
    </div>
  );
}

export function PlanosPorPerfil() {
  const [id, setId] = useState("igrejas");
  const perfil = perfis.find((p) => p.id === id) ?? perfis[0];
  const contrato = [
    { nome: "Você manda", texto: perfil.contrato.manda },
    { nome: "Nós fazemos", texto: perfil.contrato.fazemos },
    { nome: "Você recebe", texto: perfil.contrato.recebe },
    { nome: "Não entra", texto: perfil.contrato.fora },
  ];

  const aba = (p: Perfil) => (
    <button
      key={p.id}
      type="button"
      aria-pressed={p.id === id}
      onClick={() => setId(p.id)}
      className={`min-h-12 rounded-full border px-5 text-base font-medium transition-colors sm:min-h-14 sm:px-8 sm:text-xl ${
        p.id === id
          ? "border-foreground bg-foreground text-background"
          : "border-foreground/25 hover:border-foreground"
      }`}
    >
      {p.aba}
    </button>
  );

  return (
    <>
      <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
        Escolha seu plano para
      </h2>
      <div role="group" aria-label="Perfil de cliente" className="mt-7 flex flex-wrap gap-2 sm:gap-3">
        {perfis.slice(0, 2).map(aba)}
      </div>
      <details className="group mt-4">
        <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-3 font-medium [&::-webkit-details-marker]:hidden">
          Empresas, podcasts e agências
          <span aria-hidden="true" className="text-2xl font-normal transition-transform group-open:rotate-45">+</span>
        </summary>
        <div role="group" aria-label="Outros perfis" className="mt-2 flex flex-wrap gap-2 sm:gap-3">{perfis.slice(2).map(aba)}</div>
      </details>
      <p className="mt-4 text-sm text-muted">
        Seu caso é outro?{" "}
        <a href={linkWhatsapp("Olá! Meu caso é diferente dos planos do site. Quero explicar o que preciso.")} target="_blank" rel="noopener noreferrer" className={ligacao}>
          Conte para a equipe
        </a>
      </p>
      <p className="mt-7 max-w-2xl text-base leading-relaxed text-muted" aria-live="polite">
        {perfil.intro} Escolha um plano e feche com a equipe pelo WhatsApp.
      </p>

      <ul className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {perfil.pacotes.map((pacote, i) => {
          const destaque = i === 1;
          const fixo = pacote.preco.startsWith("R$");
          const suave = destaque ? "text-background/75" : "text-muted";
          return (
            <li
              key={pacote.nome}
              className={`flex flex-col rounded-[2rem] border p-7 ${
                destaque ? "border-foreground bg-foreground text-background" : "border-foreground/20"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-2xl font-semibold tracking-tight">{pacote.nome}</h3>
                {(destaque || pacote.selo) && (
                  <span className="rounded-full border border-current px-3 py-1 text-xs font-medium">{destaque ? "Recomendado" : pacote.selo}</span>
                )}
              </div>
              <p className={`mt-3 text-sm leading-relaxed xl:min-h-24 ${suave}`}>{pacote.para}</p>
              <p className="mt-6 whitespace-nowrap">
                  <span className="text-4xl font-semibold tracking-tight">{pacote.preco}</span>
                  {fixo && <span className={`ml-1.5 ${suave}`}>/mês</span>}
                </p>
              <p className={`mt-1 text-sm ${suave}`}>{pacote.primeiroMes ?? "Plano mensal"}</p>
              {pacote.detalhePrimeiroMes && <p className={`mt-1 text-xs leading-relaxed ${suave}`}>{pacote.detalhePrimeiroMes}</p>}
              <a
                href={linkWhatsapp(`Olá! Tenho interesse no Plano ${pacote.nome}${fixo ? ` (${pacote.preco}/mês)` : ""} ${perfil.mensagem}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className={`${botao} mt-6 ${destaque ? "bg-background text-foreground" : "bg-foreground text-background"}`}
              >
                Quero o {pacote.nome}
              </a>
              <p className={`mt-7 border-t pt-5 text-sm ${destaque ? "border-background/25" : "border-foreground/15"}`}>
                <span className={suave}>Você recebe por mês</span>
                <span className="mt-1 block text-xl font-semibold leading-tight tracking-tight">{pacote.total}</span>
                <span className={`mt-1.5 block leading-snug ${suave}`}>{pacote.ritmo}</span>
              </p>
              <ul className="mt-5 space-y-3 text-[15px] leading-snug">
                {pacote.itens.map((item) => {
                  const [texto, tipo] = typeof item === "string" ? [item] : item;
                  return (
                  <li key={texto} className="grid grid-cols-[1.25rem_1fr] gap-2">
                    <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-0.5 h-4 w-4 fill-none stroke-current" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2.5 8.5l3.5 3.5 7.5-8" />
                    </svg>
                    <span>
                      {texto}
                      {tipo && <a href="#tipos" className="mt-1 block w-fit font-semibold underline underline-offset-4">{tipos[tipo].nome}</a>}
                    </span>
                  </li>
                  );
                })}
              </ul>
            </li>
          );
        })}

        <li id="sob-medida" className="flex scroll-mt-24 flex-col rounded-[2rem] border border-dashed border-foreground/40 p-7">
          <h3 className="text-2xl font-semibold tracking-tight">Sob medida</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted xl:min-h-24">
            Um vídeo só, ou um projeto que não cabe em plano mensal.
          </p>
          <p className="mt-6 text-4xl font-semibold tracking-tight">A combinar</p>
          <p className="mt-1 text-sm text-muted">Conforme o roteiro e o prazo</p>
          <a
            href={linkWhatsapp(`Olá! Quero um orçamento de trabalho específico ${perfil.mensagem}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${botao} mt-6 border border-foreground/25`}
          >
            Pedir orçamento
          </a>
          <ul className="mt-7 list-disc space-y-3 pl-5 text-[15px] leading-snug">
            {perfil.sobMedida.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </li>
      </ul>

      <dl className="mt-14 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
        {contrato.map((c) => (
          <div key={c.nome} className="border-t-2 border-foreground pt-4">
            <dt className="text-xl font-semibold tracking-tight">{c.nome}</dt>
            <dd className="mt-2 text-base leading-relaxed text-muted">{c.texto}</dd>
          </div>
        ))}
      </dl>

      {perfil.videosBasico && <ContaDeHoras videos={perfil.videosBasico} pacote={perfil.pacotes[0]} />}

      <details className="group mt-10 border-y border-foreground/20">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-xl font-medium tracking-tight [&::-webkit-details-marker]:hidden">
          Comparar os planos item por item
          <span aria-hidden="true" className="text-2xl font-normal transition-transform group-open:rotate-45">+</span>
        </summary>
        <p className="pb-2 text-sm text-muted md:hidden">Arraste a tabela para o lado para ver os três planos.</p>
        <div className="overflow-x-auto pb-6" tabIndex={0} role="region" aria-label="Comparativo dos planos">
          <table className="w-full min-w-[42rem] text-left text-[15px]">
            <thead>
              <tr>
                <td />
                {perfil.pacotes.map((p) => (
                  <th key={p.nome} scope="col" className="py-3 pr-4 text-lg font-semibold">{p.nome}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-foreground/10">
              {comparativo[perfil.id].filter((l) => emEdicao || l.valores.every(Boolean)).map((linha) => (
                <tr key={linha.item}>
                  <th scope="row" className="py-3.5 pr-4 font-normal text-muted">{linha.item}</th>
                  {linha.valores.map((v, i) => (
                    <td key={i} className="py-3.5 pr-4"><Valor v={v} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <p className="mt-8 text-sm text-muted">
        {perfil.id === "igrejas" && (
          <>
            <PageLink href="/igrejas/" className={ligacao}>Ver prazos, ajustes e o que está incluso</PageLink> ou{" "}
          </>
        )}
        <a
          href={linkWhatsapp(`Olá! Quero ajuda para escolher um plano ${perfil.mensagem}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className={ligacao}
        >
          {perfil.id === "igrejas" ? "pedir ajuda para escolher" : "Pedir ajuda para escolher"}
        </a>
      </p>
    </>
  );
}
