"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  carregarVideoDriveEmPedacos,
  formatarTempoVideo,
  lerTempoVideo,
  resolverUrlDownloadAlta,
  resolverUrlImagem,
  resolverUrlMidia,
  temProxyDriveConfigurado,
} from "@/lib/drive";
import { ClientJobs } from "@/components/portal/client-jobs";
import type { DadosPainelCliente, ModoDemo } from "@/lib/portal-service";
import {
  aprovarEntregaCliente,
  enviarPedidosDeAjuste,
} from "@/lib/portal-service";
import {
  ASSUNTOS_AJUSTE,
  formatarDataCurta,
  formatarDataHora,
  mapearEtapaCliente,
  rotuloFormato,
  type AssuntoAjuste,
  type ContaUsuario,
  type EntregaCliente,
  type EtapaCliente,
  type OndeAjuste,
  type RascunhoAjuste,
  type RevisaoEntrega,
} from "@/lib/portal-types";

type ClientWorkspaceProps = {
  conta: ContaUsuario;
  modoDemo: ModoDemo;
  dados: DadosPainelCliente;
  aoRecarregarDados: () => Promise<void>;
  seletorAdmin?: React.ReactNode;
};

const filtrosEtapa: { chave: "todas" | EtapaCliente; rotulo: string }[] = [
  { chave: "todas", rotulo: "Todas" },
  { chave: "para_aprovar", rotulo: "Para aprovar" },
  { chave: "em_edicao", rotulo: "Em edição" },
  { chave: "recebido", rotulo: "Recebido" },
  { chave: "pronto", rotulo: "Pronto" },
];

function chaveRascunhoStorage(clienteId: string, entregaId: string): string {
  return `oeditor_rascunhos_${clienteId}_${entregaId}`;
}

// Em telas estreitas o detalhe fica abaixo da lista: leva o cliente até ele
function rolarAteDetalhe(
  detalhe: HTMLElement | null,
  behavior: ScrollBehavior = "auto",
) {
  if (!detalhe || window.matchMedia("(min-width: 1024px)").matches) return;
  const cabecalho = document.querySelector("header")?.offsetHeight ?? 0;
  window.scrollTo({
    top: detalhe.getBoundingClientRect().top + window.scrollY - cabecalho - 16,
    behavior,
  });
}

export function ClientWorkspace({
  conta,
  modoDemo,
  dados,
  aoRecarregarDados,
  seletorAdmin,
}: ClientWorkspaceProps) {
  const { ficha, entregas, revisoesPorEntrega, jobs } = dados;
  const detalheRef = useRef<HTMLDivElement>(null);

  function abrirEntrega(id: string) {
    setEntregaSelecionadaId(id);
    rolarAteDetalhe(detalheRef.current);
  }

  const [filtro, setFiltro] = useState<"todas" | EtapaCliente>("todas");
  const [entregaSelecionadaId, setEntregaSelecionadaId] = useState<string>(
    () =>
      entregas.find((e) => e.situacao === "CONFERIR")?.id ??
      entregas[0]?.id ??
      "",
  );

  // No celular, quem tem prévia para aprovar já entra nela. Só na primeira abertura
  // e nunca na visita do admin.
  const abrirNaPrevia = useRef(
    !seletorAdmin && entregas.some((e) => e.situacao === "CONFERIR"),
  );
  useEffect(() => {
    if (abrirNaPrevia.current) rolarAteDetalhe(detalheRef.current, "instant");
  }, []);

  const entregasFiltradas = useMemo(() => {
    if (filtro === "todas") return entregas;
    return entregas.filter(
      (e) => mapearEtapaCliente(e.situacao).chave === filtro,
    );
  }, [entregas, filtro]);

  const entregaAtual: EntregaCliente | null = useMemo(
    () =>
      entregas.find((e) => e.id === entregaSelecionadaId) ??
      entregasFiltradas[0] ??
      null,
    [entregas, entregasFiltradas, entregaSelecionadaId],
  );

  const contagens = useMemo(() => {
    const mapa = {
      todas: entregas.length,
      recebido: 0,
      em_edicao: 0,
      para_aprovar: 0,
      pronto: 0,
    };
    for (const e of entregas) {
      mapa[mapearEtapaCliente(e.situacao).chave] += 1;
    }
    return mapa;
  }, [entregas]);

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-10 sm:py-14">
      {seletorAdmin}

      {/* 1. CABEÇALHO E INFORMAÇÕES DO CONTRATO */}
      <section className="border-b border-foreground/10 pb-10">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted">
              Painel do cliente
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
              {ficha.nome}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-2 rounded-full border border-foreground/15 px-3.5 py-1.5 font-medium">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  ficha.statusContrato === "ativo"
                    ? "bg-emerald-600"
                    : "bg-amber-600"
                }`}
              />
              Contrato {ficha.statusContrato}
            </span>
            <span className="font-mono text-muted">
              Vigência: {formatarDataCurta(ficha.ate ?? conta.ate)}
            </span>
          </div>
        </div>

        {ficha.resumoContrato && (
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted">
            {ficha.resumoContrato}
          </p>
        )}

        {ficha.avisoEditor && (
          <div className="mt-6 border-l-2 border-foreground py-1.5 pl-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              Aviso da edição
            </p>
            <p className="mt-1 text-sm leading-relaxed text-foreground sm:text-base">
              {ficha.avisoEditor}
            </p>
          </div>
        )}

        {(ficha.cronograma.length > 0 || ficha.linksUteis.length > 0) && (
          <div className="mt-8 grid gap-8 border-t border-foreground/10 pt-8 md:grid-cols-2">
            {ficha.cronograma.length > 0 && (
              <div>
                <h2 className="text-xs uppercase tracking-[0.25em] text-muted">
                  Cronograma e etapas
                </h2>
                <ul className="mt-3 divide-y divide-foreground/10">
                  {ficha.cronograma.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-baseline justify-between gap-4 py-2.5 text-sm"
                    >
                      <span
                        className={
                          item.concluido
                            ? "text-muted line-through"
                            : "text-foreground"
                        }
                      >
                        {item.titulo}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-muted">
                        {item.prazo}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {ficha.linksUteis.length > 0 && (
              <div>
                <h2 className="text-xs uppercase tracking-[0.25em] text-muted">
                  Arquivos e pastas de apoio
                </h2>
                <ul className="mt-3 divide-y divide-foreground/10">
                  {ficha.linksUteis.map((link) => (
                    <li key={link.id}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground"
                      >
                        {link.rotulo}
                        <span aria-hidden="true" className="text-xs text-muted">
                          ↗
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 2. JOBS ABERTOS PELO CLIENTE */}
      <ClientJobs
        key={ficha.id}
        modoDemo={modoDemo}
        ficha={ficha}
        jobs={jobs}
        entregas={entregas}
        emailConta={conta.email}
        podeAbrir={conta.nivel === "cliente"}
        aoRecarregarDados={aoRecarregarDados}
        aoAbrirEntrega={(id) => {
          setFiltro("todas");
          document.getElementById("entregas")?.scrollIntoView();
          abrirEntrega(id);
        }}
      />

      {/* 3. ENTREGAS, PLAYER, AJUSTES E APROVAÇÃO */}
      <section id="entregas" className="scroll-mt-20 pt-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">
            Entregas e aprovações
          </h2>

          <div className="flex flex-wrap gap-2">
            {filtrosEtapa.map((f) => {
              const ativo = filtro === f.chave;
              const qtd = contagens[f.chave];
              return (
                <button
                  key={f.chave}
                  type="button"
                  onClick={() => setFiltro(f.chave)}
                  className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-xs font-medium transition-colors ${
                    ativo
                      ? "bg-foreground text-background"
                      : "border border-foreground/15 text-muted hover:border-foreground hover:text-foreground"
                  }`}
                >
                  <span>{f.rotulo}</span>
                  <span
                    className={`font-mono text-[11px] ${
                      ativo ? "text-background/75" : "text-muted"
                    }`}
                  >
                    {qtd}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {entregas.length === 0 ? (
          <p className="mt-10 border-y border-foreground/10 py-12 text-sm text-muted">
            Nenhuma entrega cadastrada neste contrato até o momento.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 items-start gap-10 lg:grid-cols-[20rem_minmax(0,1fr)]">
            {/* Lista lateral de entregas */}
            <div className="divide-y divide-foreground/10 border-y border-foreground/10">
              {entregasFiltradas.length === 0 ? (
                <p className="py-6 text-sm text-muted">
                  Nenhuma entrega nesta etapa.
                </p>
              ) : (
                entregasFiltradas.map((item) => {
                  const selecionado = entregaAtual?.id === item.id;
                  const etapa = mapearEtapaCliente(item.situacao);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => abrirEntrega(item.id)}
                      className={`block w-full py-4 text-left transition-colors ${
                        selecionado
                          ? "px-3 bg-foreground/[0.05]"
                          : "px-1 hover:bg-foreground/[0.025]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-muted">
                          #{item.numero}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            etapa.chave === "para_aprovar"
                              ? "bg-foreground text-background"
                              : etapa.chave === "pronto"
                                ? "border border-emerald-700/30 text-emerald-800"
                                : "border border-foreground/15 text-muted"
                          }`}
                        >
                          {etapa.rotulo}
                        </span>
                      </div>
                      <p className="mt-1.5 text-base font-medium tracking-tight text-foreground">
                        {item.titulo}
                      </p>
                      <div className="mt-1 flex items-center justify-between text-xs text-muted">
                        <span>{rotuloFormato(item.formato)}</span>
                        {item.pendencias > 0 && (
                          <span className="font-mono">
                            {item.pendencias} ajuste(s) aberto(s)
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Painel de detalhe da entrega selecionada */}
            <div ref={detalheRef} className="min-w-0">
              <div className="mb-1 flex flex-wrap items-center justify-between gap-x-4 lg:hidden">
                {entregas.length > 1 && (
                  <a
                    href="#entregas"
                    className="inline-flex h-10 items-center text-xs text-muted underline underline-offset-4"
                  >
                    Ver todas as entregas ({entregas.length})
                  </a>
                )}
                {/* A página já abre aqui no celular, abaixo da seção de jobs */}
                {conta.nivel === "cliente" && jobs && (
                  <a
                    href="#jobs"
                    className="inline-flex h-10 items-center rounded-full border border-foreground/25 px-4 text-xs font-medium"
                  >
                    Novo job
                  </a>
                )}
              </div>
              {entregaAtual && (
                <DetalheEntregaView
                  key={entregaAtual.id}
                  conta={conta}
                  modoDemo={modoDemo}
                  entrega={entregaAtual}
                  revisoes={revisoesPorEntrega[entregaAtual.id] ?? []}
                  aoRecarregarDados={aoRecarregarDados}
                />
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function lerRascunhosSalvos(storageKey: string): RascunhoAjuste[] {
  if (typeof window === "undefined") return [];
  try {
    const salvo = window.localStorage.getItem(storageKey);
    return salvo ? (JSON.parse(salvo) as RascunhoAjuste[]) : [];
  } catch {
    return [];
  }
}

function DetalheEntregaView({
  conta,
  modoDemo,
  entrega,
  revisoes,
  aoRecarregarDados,
}: {
  conta: ContaUsuario;
  modoDemo: ModoDemo;
  entrega: EntregaCliente;
  revisoes: RevisaoEntrega[];
  aoRecarregarDados: () => Promise<void>;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const versaoMidiaNaTela = entrega.versaoMidia;
  const versaoLegendaNaTela = entrega.versaoLegenda;

  // Estado de reprodução de vídeo e fallback em pedaços do Google Drive
  const [blobVideoUrl, setBlobVideoUrl] = useState<string | null>(null);
  const [progressoChunks, setProgressoChunks] = useState<number | null>(null);
  const [erroMidia, setErroMidia] = useState("");
  const [tempoAtual, setTempoAtual] = useState(0);

  useEffect(() => {
    return () => {
      if (blobVideoUrl) URL.revokeObjectURL(blobVideoUrl);
    };
  }, [blobVideoUrl]);

  // Estado do carrossel e marcação de ponto (x%, y%)
  const [indiceSlide, setIndiceSlide] = useState(0);
  const [pontoMarcado, setPontoMarcado] = useState<{
    x: number;
    y: number;
  } | null>(null);

  // Versão nova da mídia: descarta o vídeo baixado e o slide marcado da versão anterior,
  // senão o cliente veria o corte antigo e aprovaria o carimbo novo
  const [versaoDoPlayer, setVersaoDoPlayer] = useState(versaoMidiaNaTela);
  if (versaoDoPlayer !== versaoMidiaNaTela) {
    setVersaoDoPlayer(versaoMidiaNaTela);
    setBlobVideoUrl(null);
    setProgressoChunks(null);
    setErroMidia("");
    setTempoAtual(0);
    setIndiceSlide(0);
    setPontoMarcado(null);
  }

  // Formulário de ajuste + rascunhos locais no aparelho
  const [onde, setOnde] = useState<OndeAjuste>(
    entrega.formato === "carrossel" ? "IMAGEM" : "VIDEO",
  );
  const [tempoOuSlideManual, setTempoOuSlideManual] = useState("");
  const [assunto, setAssunto] = useState<AssuntoAjuste>("Cena / Corte");
  const [textoPedido, setTextoPedido] = useState("");
  const storageKey = chaveRascunhoStorage(entrega.clienteId, entrega.id);
  const [rascunhos, setRascunhos] = useState<RascunhoAjuste[]>(() =>
    lerRascunhosSalvos(storageKey),
  );

  // Feedback de ações
  const [processando, setProcessando] = useState(false);
  const [avisoTela, setAvisoTela] = useState<{
    tipo: "ok" | "alerta";
    texto: string;
  } | null>(null);
  const [legendaCopiada, setLegendaCopiada] = useState(false);
  const [soAbertos, setSoAbertos] = useState(false);
  // Guarda as versões do momento do toque: se uma mudar, a confirmação some sozinha
  const [aConfirmar, setAConfirmar] = useState<{
    alvo: "MIDIA" | "LEGENDA" | "AMBOS";
    versaoMidia: string;
    versaoLegenda: string;
  } | null>(null);

  function pedirConfirmacao(alvo: "MIDIA" | "LEGENDA" | "AMBOS") {
    setAvisoTela(null);
    setAConfirmar({
      alvo,
      versaoMidia: versaoMidiaNaTela,
      versaoLegenda: versaoLegendaNaTela,
    });
  }

  function atualizarRascunhos(novos: RascunhoAjuste[]) {
    setRascunhos(novos);
    if (typeof window !== "undefined") {
      try {
        if (novos.length === 0) window.localStorage.removeItem(storageKey);
        else window.localStorage.setItem(storageKey, JSON.stringify(novos));
      } catch {
        // Ignora bloqueio de storage
      }
    }
  }

  // Celular: com o teclado aberto sobra pouca tela e o navegador empurra o vídeo
  // para fora. Enquanto o campo rápido está em foco, o vídeo encolhe para caber
  // junto com o campo no espaço acima do teclado, e o cabeçalho fixo e a lista de
  // pedidos somem (a classe no <html> é lida pelo portal-header).
  const formRapidoRef = useRef<HTMLFormElement>(null);
  const alturaSemTeclado = useRef(0);
  const [alturaVideoComTeclado, setAlturaVideoComTeclado] = useState<
    number | null
  >(null);

  function definirAlturaComTeclado(altura: number | null) {
    document.documentElement.classList.toggle("teclado-aberto", altura !== null);
    setAlturaVideoComTeclado(altura);
  }

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const ajustar = () => {
      const video = videoRef.current;
      const form = formRapidoRef.current;
      const cheia = Math.max(window.innerHeight, alturaSemTeclado.current);
      if (
        !video ||
        !form ||
        !form.contains(document.activeElement) ||
        vv.height > cheia - 120
      ) {
        definirAlturaComTeclado(null);
        return;
      }
      const topo = vv.offsetTop + 8;
      definirAlturaComTeclado(
        Math.max(120, vv.height - form.offsetHeight - 36),
      );
      // Depois de o vídeo encolher, encosta ele logo abaixo do cabeçalho
      requestAnimationFrame(() =>
        window.scrollBy(0, video.getBoundingClientRect().top - topo),
      );
    };
    vv.addEventListener("resize", ajustar);
    return () => {
      vv.removeEventListener("resize", ajustar);
      document.documentElement.classList.remove("teclado-aberto");
    };
  }, []);

  function marcarPontoAtualDoVideo() {
    alturaSemTeclado.current = window.visualViewport?.height ?? 0;
    if (videoRef.current) {
      videoRef.current.pause();
      const t = formatarTempoVideo(videoRef.current.currentTime);
      setOnde("VIDEO");
      setTempoOuSlideManual(t);
    }
  }

  function irParaTempo(segundos: number) {
    const video = videoRef.current;
    if (!video) return;
    const pular = () => {
      video.currentTime = segundos;
    };
    video.pause();
    // Sem os metadados o salto se perde (no iPhone eles podem chegar só no play)
    if (video.readyState >= 1) pular();
    else video.addEventListener("loadedmetadata", pular, { once: true });
    // Só rola se o vídeo não estiver inteiro na tela
    video.scrollIntoView({ block: "nearest" });
    video.focus({ preventScroll: true });
  }

  function irParaSlide(indice: number) {
    setIndiceSlide(indice);
    setPontoMarcado(null);
    setTempoOuSlideManual(`Slide ${String(indice + 1).padStart(2, "0")}`);
  }

  function marcarCliqueNoSlide(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setPontoMarcado({ x, y });
    setOnde("IMAGEM");
    setTempoOuSlideManual(
      `Slide ${String(indiceSlide + 1).padStart(2, "0")}`,
    );
  }

  async function tentarFallbackDriveEmPedacos() {
    if (!entrega.drivePreviaId || !temProxyDriveConfigurado() || blobVideoUrl) {
      setErroMidia(
        "Não foi possível reproduzir a prévia diretamente neste navegador.",
      );
      return;
    }
    try {
      setErroMidia("");
      setProgressoChunks(1);
      const urlLocal = await carregarVideoDriveEmPedacos(entrega, (pct) =>
        setProgressoChunks(pct),
      );
      setBlobVideoUrl(urlLocal);
      setProgressoChunks(null);
    } catch (err) {
      setProgressoChunks(null);
      setErroMidia(
        err instanceof Error
          ? err.message
          : "Falha ao carregar vídeo em pedaços.",
      );
    }
  }

  function adicionarAoRascunho(e: React.FormEvent) {
    e.preventDefault();
    if (!textoPedido.trim()) return;

    const referencia =
      onde === "VIDEO"
        ? tempoOuSlideManual || formatarTempoVideo(tempoAtual)
        : onde === "IMAGEM"
          ? tempoOuSlideManual ||
            `Slide ${String(indiceSlide + 1).padStart(2, "0")}`
          : "";

    const novo: RascunhoAjuste = {
      idLocal: `rasc-${Date.now()}`,
      onde,
      tempoOuSlide: referencia,
      ponto: onde === "IMAGEM" ? pontoMarcado : null,
      assunto: onde === "LEGENDA" ? "Legenda do post" : assunto,
      pedido: textoPedido.trim(),
      versaoVista:
        onde === "LEGENDA" ? versaoLegendaNaTela : versaoMidiaNaTela,
      criadoEm: new Date().toISOString(),
    };

    atualizarRascunhos([...rascunhos, novo]);
    setTextoPedido("");
    setPontoMarcado(null);
    setAvisoTela({
      tipo: "ok",
      texto:
        "Ajuste guardado no rascunho deste aparelho. Você pode acrescentar outros pontos ou clicar em Enviar pedidos.",
    });
  }

  // A gravação já aconteceu: falha só na recarga não pode virar erro da ação
  async function recarregarSemDerrubarAviso(): Promise<boolean> {
    try {
      await aoRecarregarDados();
      return true;
    } catch {
      return false;
    }
  }

  async function enviarRascunhosAgora() {
    if (rascunhos.length === 0) return;
    setProcessando(true);
    setAvisoTela(null);
    try {
      const res = await enviarPedidosDeAjuste({
        modoDemo,
        clienteId: entrega.clienteId,
        entregaId: entrega.id,
        versaoMidiaVista: versaoMidiaNaTela,
        versaoLegendaVista: versaoLegendaNaTela,
        autorNome: conta.nome || "Cliente",
        rascunhos,
      });

      if (!res.ok) {
        await recarregarSemDerrubarAviso();
        setAvisoTela({ tipo: "alerta", texto: res.mensagem });
        return;
      }

      // Gravou: limpa o rascunho antes de recarregar, senão uma falha na recarga
      // mostraria erro e o cliente reenviaria o mesmo pedido
      atualizarRascunhos([]);
      const recarregou = await recarregarSemDerrubarAviso();
      setAvisoTela({
        tipo: "ok",
        texto: recarregou
          ? "Pedidos de ajuste enviados para a edição."
          : "Pedidos de ajuste enviados para a edição. Atualize a página para ver o histórico.",
      });
    } catch (err) {
      setAvisoTela({
        tipo: "alerta",
        texto:
          err instanceof Error
            ? err.message
            : "Não foi possível enviar os ajustes.",
      });
    } finally {
      setProcessando(false);
    }
  }

  async function aprovar(alvo: "MIDIA" | "LEGENDA" | "AMBOS") {
    setAConfirmar(null);
    setProcessando(true);
    setAvisoTela(null);
    try {
      const res = await aprovarEntregaCliente({
        modoDemo,
        clienteId: entrega.clienteId,
        entregaId: entrega.id,
        alvo,
        versaoMidiaVista: versaoMidiaNaTela,
        versaoLegendaVista: versaoLegendaNaTela,
        autorNome: conta.nome || "Cliente",
      });

      const recarregou = await recarregarSemDerrubarAviso();

      if (!res.ok) {
        setAvisoTela({ tipo: "alerta", texto: res.mensagem });
        return;
      }

      const textoOk =
        alvo === "AMBOS"
          ? "Mídia e legenda aprovadas com sucesso!"
          : alvo === "MIDIA"
            ? "Mídia aprovada nesta versão!"
            : "Legenda aprovada!";
      setAvisoTela({
        tipo: "ok",
        texto: recarregou
          ? textoOk
          : `${textoOk} Atualize a página para ver a situação nova.`,
      });
    } catch (err) {
      setAvisoTela({
        tipo: "alerta",
        texto:
          err instanceof Error
            ? err.message
            : "Não foi possível registrar a aprovação.",
      });
    } finally {
      setProcessando(false);
    }
  }

  async function copiarLegenda() {
    if (!entrega.legendaPost) return;
    try {
      await navigator.clipboard.writeText(entrega.legendaPost);
      setLegendaCopiada(true);
      setTimeout(() => setLegendaCopiada(false), 2500);
    } catch {
      // Fallback silencioso
    }
  }

  const etapa = mapearEtapaCliente(entrega.situacao);
  const srcMidia =
    blobVideoUrl || resolverUrlMidia(entrega.previaUrl, entrega.drivePreviaId);
  const slides = entrega.slides ?? [];
  const slideAtual = slides[indiceSlide];
  const temLegenda = Boolean(entrega.legendaPost.trim());
  const urlAlta = resolverUrlDownloadAlta(entrega.altaUrl);

  const podeAprovarMidia =
    entrega.situacao !== "RECEBIDO" &&
    entrega.situacao !== "EM_EDICAO" &&
    (entrega.formato === "carrossel" ? slides.length > 0 : Boolean(srcMidia));
  const alvoAConfirmar =
    aConfirmar?.versaoMidia === versaoMidiaNaTela &&
    aConfirmar.versaoLegenda === versaoLegendaNaTela
      ? aConfirmar.alvo
      : null;
  // Mesmo critério de aprovarEntregaCliente: estes pedidos serão encerrados
  const pedidosQueEncerram = revisoes.filter(
    (r) =>
      r.tipo === "AJUSTE" &&
      (r.situacao === "ABERTO" || r.situacao === "DUVIDA") &&
      (r.onde === "LEGENDA"
        ? alvoAConfirmar !== "MIDIA"
        : alvoAConfirmar !== "LEGENDA"),
  );

  const pedidoEmAberto = (r: RevisaoEntrega) =>
    r.tipo === "AJUSTE" && (r.situacao === "ABERTO" || r.situacao === "DUVIDA");
  const revisoesVisiveis = soAbertos
    ? revisoes.filter(pedidoEmAberto)
    : revisoes;
  // Pontos do vídeo com pedido, em ordem de tempo. Os encerrados ficam só no histórico
  const pontosNoVideo = revisoes
    .flatMap((r) => {
      const segundos =
        r.tipo === "AJUSTE" && r.onde === "VIDEO" && r.situacao !== "ENCERRADO"
          ? lerTempoVideo(r.tempoOuSlide)
          : null;
      return segundos === null ? [] : [{ rev: r, segundos }];
    })
    .sort((a, b) => a.segundos - b.segundos);

  return (
    <div className="space-y-5 sm:space-y-8">
      {/* Título e metadados da entrega */}
      <div className="border-b border-foreground/10 pb-4 sm:pb-6">
        <div>
          <p className="font-mono text-xs text-muted">
            ENTREGA #{entrega.numero} · {rotuloFormato(entrega.formato)}
          </p>
          <h3 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
            {entrega.titulo}
          </h3>
          <p className="mt-1 text-sm text-muted">
            {etapa.detalhe} · Versão atual:{" "}
            <span className="font-mono text-foreground">
              {entrega.versaoMidia}
            </span>
          </p>
        </div>
      </div>

      {avisoTela && (
        <div
          role="status"
          className={`border-l-2 py-2 pl-4 text-sm leading-relaxed ${
            avisoTela.tipo === "alerta"
              ? "border-amber-700 text-amber-950"
              : "border-foreground text-foreground"
          }`}
        >
          {avisoTela.texto}
        </div>
      )}

      {/* PALCO DE MÍDIA (VÍDEO OU CARROSSEL) */}
      <div className="overflow-hidden rounded-[1.75rem] bg-black text-white">
        {entrega.formato === "carrossel" ? (
          <div className="p-4 sm:p-6">
            {slides.length === 0 ? (
              <p className="py-20 text-center text-sm text-white/60">
                Slides do carrossel ainda em preparação.
              </p>
            ) : (
              <div>
                <div
                  onClick={marcarCliqueNoSlide}
                  title="Toque na imagem para marcar o ponto exato de um ajuste"
                  className="relative mx-auto max-w-md cursor-crosshair overflow-hidden rounded-2xl bg-neutral-900"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolverUrlImagem(slideAtual?.url ?? "")}
                    alt={
                      slideAtual?.legenda ??
                      `Slide ${indiceSlide + 1} de ${slides.length}`
                    }
                    className="aspect-square w-full object-cover select-none"
                  />
                  {pontoMarcado && (
                    <span
                      style={{
                        left: `${pontoMarcado.x}%`,
                        top: `${pontoMarcado.y}%`,
                      }}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-foreground px-2 py-0.5 font-mono text-[10px] text-background shadow-lg"
                    >
                      {pontoMarcado.x}%, {pontoMarcado.y}%
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-white/80">
                  <div>
                    <span className="font-mono">
                      Slide {String(indiceSlide + 1).padStart(2, "0")} /{" "}
                      {String(slides.length).padStart(2, "0")}
                    </span>
                    {slideAtual?.legenda && (
                      <span className="ml-3 text-white/65">
                        {slideAtual.legenda}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={indiceSlide === 0}
                      onClick={() => irParaSlide(indiceSlide - 1)}
                      className="min-h-11 rounded-full border border-white/20 px-4 disabled:opacity-35"
                    >
                      Anterior
                    </button>
                    <button
                      type="button"
                      disabled={indiceSlide >= slides.length - 1}
                      onClick={() => irParaSlide(indiceSlide + 1)}
                      className="min-h-11 rounded-full border border-white/20 px-4 disabled:opacity-35"
                    >
                      Próximo
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-[11px] text-white/50">
                  Dica: toque em qualquer ponto da imagem para marcar a posição
                  exata (x%, y%) no pedido de ajuste.
                </p>
              </div>
            )}
          </div>
        ) : srcMidia ? (
          <div className="p-3 sm:p-5">
            <div
              className={
                entrega.formato === "video_vertical"
                  ? "mx-auto max-w-xs sm:max-w-sm"
                  : "w-full"
              }
            >
              <video
                key={versaoMidiaNaTela}
                ref={videoRef}
                src={srcMidia}
                controls
                playsInline
                preload="metadata"
                onTimeUpdate={(e) =>
                  setTempoAtual(e.currentTarget.currentTime || 0)
                }
                onPause={(e) => {
                  const t = formatarTempoVideo(e.currentTarget.currentTime);
                  setTempoOuSlideManual(t);
                }}
                onSeeked={(e) => {
                  // Com o vídeo pausado, arrastar a barra também atualiza o tempo do pedido
                  if (!e.currentTarget.paused) return;
                  setTempoOuSlideManual(
                    formatarTempoVideo(e.currentTarget.currentTime),
                  );
                }}
                onError={tentarFallbackDriveEmPedacos}
                style={
                  alturaVideoComTeclado
                    ? { maxHeight: alturaVideoComTeclado }
                    : undefined
                }
                className={`w-full scroll-my-24 rounded-xl bg-black ${
                  entrega.formato === "video_vertical"
                    ? "max-h-[55svh] aspect-[9/16] object-contain sm:max-h-[70vh]"
                    : "aspect-video object-contain"
                }`}
              />
            </div>

            <p
              className={`mt-3 px-1 font-mono text-xs text-white/75 ${alturaVideoComTeclado ? "hidden" : ""}`}
            >
              Tempo atual: {formatarTempoVideo(tempoAtual)}
              {progressoChunks !== null &&
                ` · Carregando prévia (${progressoChunks}%)`}
            </p>

            {pontosNoVideo.length > 0 && !alturaVideoComTeclado && (
              <div className="mt-3 px-1">
                <p className="text-xs text-white/75">Pedidos neste vídeo</p>
                <ul className="mt-1.5 flex flex-wrap gap-2">
                  {pontosNoVideo.map(({ rev, segundos }) => {
                    const outraVersao = rev.versaoVista !== versaoMidiaNaTela;
                    const estado = pedidoEmAberto(rev) ? "aberto" : "feito";
                    return (
                      <li key={rev.id}>
                        <button
                          type="button"
                          onClick={() => irParaTempo(segundos)}
                          title={rev.pedido}
                          aria-label={`Ir para ${rev.tempoOuSlide}, pedido ${estado}${outraVersao ? ", feito em outra versão" : ""}: ${rev.pedido}`}
                          className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-xs transition-colors hover:border-white ${
                            estado === "aberto"
                              ? "border-white/60 text-white"
                              : "border-white/25 text-white/75"
                          }`}
                        >
                          <span className="font-mono">
                            {rev.tempoOuSlide}
                            {outraVersao && "*"}
                          </span>
                          {estado}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {pontosNoVideo.some(
                  ({ rev }) => rev.versaoVista !== versaoMidiaNaTela,
                ) && (
                  <p className="mt-1.5 text-xs text-white/75">
                    * Pedido feito em outra versão: o ponto pode ter mudado.
                  </p>
                )}
              </div>
            )}

            {/* Pedido rápido sem sair do vídeo: tocar no campo pausa e marca o tempo.
                Usa o assunto escolhido no formulário completo, mais abaixo. */}
            <form
              ref={formRapidoRef}
              onSubmit={adicionarAoRascunho}
              className="mt-3 space-y-2.5"
            >
              <label className="block px-1 text-xs text-white/75">
                Pedir ajuste em{" "}
                <span className="font-mono text-white">
                  {tempoOuSlideManual || formatarTempoVideo(tempoAtual)}
                </span>
                <textarea
                  rows={2}
                  required
                  value={textoPedido}
                  onFocus={marcarPontoAtualDoVideo}
                  onBlur={() => definirAlturaComTeclado(null)}
                  onChange={(e) => setTextoPedido(e.target.value)}
                  placeholder="Toque aqui para pausar e escrever o que muda neste ponto…"
                  className="mt-1.5 w-full rounded-2xl border border-white/25 bg-transparent p-3.5 text-base leading-relaxed text-white placeholder:text-white/50 focus:border-white focus:outline-none sm:text-sm"
                />
              </label>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="submit"
                  className="inline-flex h-10 items-center rounded-full border border-white/25 px-5 text-xs font-medium text-white transition-colors hover:border-white"
                >
                  Adicionar ao rascunho
                </button>
                {rascunhos.length > 0 && (
                  <button
                    type="button"
                    disabled={processando}
                    onClick={enviarRascunhosAgora}
                    className="inline-flex h-10 items-center rounded-full bg-white px-5 text-xs font-medium text-black disabled:opacity-50"
                  >
                    {processando
                      ? "Enviando…"
                      : `Enviar ${rascunhos.length} pedido(s)`}
                  </button>
                )}
              </div>
              {avisoTela && (
                <p
                  className={`px-1 text-xs leading-relaxed ${
                    avisoTela.tipo === "alerta"
                      ? "text-amber-300"
                      : "text-white/85"
                  }`}
                >
                  {avisoTela.texto}
                </p>
              )}
            </form>

            {erroMidia && (
              <p className="mt-2 px-1 text-xs text-amber-300">{erroMidia}</p>
            )}
          </div>
        ) : (
          <p className="py-20 text-center text-sm text-white/65">
            A prévia deste trabalho ainda está em edição.
          </p>
        )}
      </div>

      {urlAlta && (
        <a
          href={urlAlta}
          download
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center rounded-full border border-foreground/20 px-5 text-xs font-medium transition-colors hover:border-foreground"
        >
          Baixar arquivo em alta
        </a>
      )}

      {/* BARRA DE DECISÃO: APROVAR MÍDIA / LEGENDA */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-foreground/10 py-5">
        <div className="space-y-1 text-sm">
          <p className="font-medium text-foreground">
            Situação de aprovação desta versão
          </p>
          <p className="text-xs text-muted">
            Mídia:{" "}
            <strong className="text-foreground">
              {entrega.midiaAprovada ? "Aprovada" : "Pendente"}
            </strong>
            {temLegenda && (
              <>
                {" · "}Legenda:{" "}
                <strong className="text-foreground">
                  {entrega.legendaAprovada ? "Aprovada" : "Pendente"}
                </strong>
              </>
            )}
          </p>
          {!entrega.midiaAprovada && !podeAprovarMidia && (
            <p className="text-xs text-muted">
              A aprovação da mídia abre quando a prévia estiver pronta.
            </p>
          )}
        </div>

        {alvoAConfirmar ? (
          <div
            role="group"
            aria-label="Confirmar aprovação"
            className="w-full space-y-3 rounded-2xl border border-foreground/20 p-5 text-sm"
          >
            <p className="font-medium text-foreground">
              {alvoAConfirmar === "AMBOS"
                ? "Aprovar a mídia e a legenda desta versão?"
                : alvoAConfirmar === "MIDIA"
                  ? "Aprovar a mídia desta versão?"
                  : "Aprovar a legenda desta versão?"}
            </p>
            {alvoAConfirmar !== "LEGENDA" &&
              entrega.situacao === "AJUSTAR" && (
                <p className="text-amber-950">
                  Esta entrega está em ajuste: a mídia na tela ainda pode não
                  ter as mudanças pedidas.
                </p>
              )}
            {pedidosQueEncerram.length > 0 && (
              <div className="text-amber-950">
                <p>
                  {pedidosQueEncerram.length === 1
                    ? "Este pedido ainda está aberto e será encerrado sem ser feito:"
                    : `Estes ${pedidosQueEncerram.length} pedidos ainda estão abertos e serão encerrados sem ser feitos:`}
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5">
                  {pedidosQueEncerram.map((r) => (
                    <li key={r.id} className="break-words">
                      {r.tempoOuSlide ? `${r.tempoOuSlide} · ` : ""}
                      {r.pedido}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {rascunhos.length > 0 && (
              <p className="text-amber-950">
                Você tem {rascunhos.length} pedido(s) no rascunho que ainda não
                foram enviados.
              </p>
            )}
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                autoFocus
                onClick={() => setAConfirmar(null)}
                className="inline-flex h-11 items-center rounded-full border border-foreground/20 px-5 text-xs font-medium transition-colors hover:border-foreground"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={() => aprovar(alvoAConfirmar)}
                className="inline-flex h-11 items-center rounded-full bg-foreground px-6 text-xs font-medium text-background"
              >
                Confirmar aprovação
              </button>
            </div>
          </div>
        ) : (
        <div className="flex flex-wrap gap-2.5">
          {!entrega.midiaAprovada && (
            <button
              type="button"
              disabled={processando || !podeAprovarMidia}
              onClick={() => pedirConfirmacao("MIDIA")}
              className="inline-flex h-10 items-center rounded-full border border-foreground/20 px-5 text-xs font-medium transition-colors hover:border-foreground disabled:opacity-40"
            >
              Aprovar somente mídia
            </button>
          )}
          {temLegenda && !entrega.legendaAprovada && (
            <button
              type="button"
              disabled={processando}
              onClick={() => pedirConfirmacao("LEGENDA")}
              className="inline-flex h-10 items-center rounded-full border border-foreground/20 px-5 text-xs font-medium transition-colors hover:border-foreground disabled:opacity-40"
            >
              Aprovar somente legenda
            </button>
          )}
          {(!entrega.midiaAprovada ||
            (temLegenda && !entrega.legendaAprovada)) && (
            <button
              type="button"
              disabled={processando || !podeAprovarMidia}
              onClick={() => pedirConfirmacao(temLegenda ? "AMBOS" : "MIDIA")}
              className="inline-flex h-10 items-center rounded-full bg-foreground px-6 text-xs font-medium text-background disabled:opacity-40"
            >
              {temLegenda ? "Aprovar mídia e legenda" : "Aprovar entrega"}
            </button>
          )}
        </div>
        )}
      </div>

      {/* LEGENDA DO POST PRONTA PARA COPIAR */}
      {temLegenda && (
        <div className="space-y-3 border-b border-foreground/10 pb-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs uppercase tracking-[0.25em] text-muted">
              Legenda da publicação
            </h4>
            <button
              type="button"
              onClick={copiarLegenda}
              className="inline-flex h-11 items-center rounded-full border border-foreground/15 px-4 text-xs font-medium transition-colors hover:border-foreground"
            >
              {legendaCopiada ? "Legenda copiada!" : "Copiar legenda"}
            </button>
          </div>
          <pre className="whitespace-pre-wrap rounded-2xl border border-foreground/10 bg-foreground/[0.02] p-5 font-sans text-sm leading-relaxed text-foreground">
            {entrega.legendaPost}
          </pre>
        </div>
      )}

      {/* PEDIDO DE AJUSTE COM RASCUNHO LOCAL */}
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <h4 className="text-xs uppercase tracking-[0.25em] text-muted">
            Pedir ajustes nesta entrega
          </h4>
          <form onSubmit={adicionarAoRascunho} className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-muted">Onde ajustar</label>
                <select
                  value={onde}
                  onChange={(e) => setOnde(e.target.value as OndeAjuste)}
                  className="mt-1 h-10 w-full rounded-xl border border-foreground/15 bg-background px-3 text-sm"
                >
                  {entrega.formato === "carrossel" ? (
                    <option value="IMAGEM">Slide do carrossel</option>
                  ) : (
                    <option value="VIDEO">Ponto do vídeo</option>
                  )}
                  {temLegenda && (
                    <option value="LEGENDA">Legenda do post</option>
                  )}
                  <option value="GERAL">Comentário geral</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-muted">
                  Assunto (obrigatório)
                </label>
                <select
                  value={onde === "LEGENDA" ? "Legenda do post" : assunto}
                  disabled={onde === "LEGENDA"}
                  onChange={(e) =>
                    setAssunto(e.target.value as AssuntoAjuste)
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-foreground/15 bg-background px-3 text-sm disabled:opacity-60"
                >
                  {ASSUNTOS_AJUSTE.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {(onde === "VIDEO" || onde === "IMAGEM") && (
              <div>
                <label htmlFor="ajuste-tempo" className="block text-xs text-muted">
                  {onde === "VIDEO"
                    ? "Tempo do vídeo (preenchido ao pausar)"
                    : "Slide / posição"}
                </label>
                <input
                  id="ajuste-tempo"
                  type="text"
                  value={tempoOuSlideManual}
                  onChange={(e) => setTempoOuSlideManual(e.target.value)}
                  placeholder={
                    onde === "VIDEO" ? "Ex.: 0:14.5" : "Ex.: Slide 02"
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-foreground/15 bg-transparent px-3 font-mono text-sm"
                />
                {pontoMarcado && onde === "IMAGEM" && (
                  <p className="mt-1 font-mono text-xs text-muted">
                    Ponto marcado na imagem: {pontoMarcado.x}%,{" "}
                    {pontoMarcado.y}%
                  </p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="ajuste-texto" className="block text-xs text-muted">
                O que precisa mudar
              </label>
              <textarea
                id="ajuste-texto"
                rows={3}
                required
                value={textoPedido}
                onChange={(e) => setTextoPedido(e.target.value)}
                placeholder="Descreva de forma direta o ajuste desejado neste trecho…"
                className="mt-1 w-full rounded-2xl border border-foreground/15 bg-transparent p-3.5 text-sm leading-relaxed focus:border-foreground focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex h-10 items-center rounded-full border border-foreground/25 px-5 text-xs font-medium transition-colors hover:border-foreground"
            >
              Adicionar ao rascunho
            </button>
          </form>

          {/* Rascunhos salvos no aparelho */}
          {rascunhos.length > 0 && (
            <div className="mt-6 rounded-2xl border border-foreground/15 p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium uppercase tracking-[0.18em]">
                  Rascunho salvo no aparelho ({rascunhos.length})
                </p>
                <button
                  type="button"
                  onClick={() => atualizarRascunhos([])}
                  className="text-xs text-muted underline underline-offset-4 hover:text-foreground"
                >
                  Limpar
                </button>
              </div>

              <ul className="mt-3 divide-y divide-foreground/10">
                {rascunhos.map((r) => (
                  <li
                    key={r.idLocal}
                    className="flex items-start justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-mono text-xs text-muted">
                        {r.onde}
                        {r.tempoOuSlide ? ` · ${r.tempoOuSlide}` : ""}
                        {r.ponto ? ` (${r.ponto.x}%, ${r.ponto.y}%)` : ""} ·{" "}
                        {r.assunto}
                      </p>
                      <p className="mt-1 text-foreground">{r.pedido}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        atualizarRascunhos(
                          rascunhos.filter((x) => x.idLocal !== r.idLocal),
                        )
                      }
                      className="shrink-0 text-xs text-muted hover:text-foreground"
                    >
                      Remover
                    </button>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled={processando}
                onClick={enviarRascunhosAgora}
                className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-foreground px-6 text-xs font-medium text-background disabled:opacity-50"
              >
                {processando
                  ? "Enviando pedidos…"
                  : `Enviar ${rascunhos.length} pedido(s) para a edição`}
              </button>
            </div>
          )}
        </div>

        {/* Histórico de revisões e respostas */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs uppercase tracking-[0.25em] text-muted">
              Histórico de revisões ({revisoes.length})
            </h4>
            {revisoes.length > 0 && (
              <button
                type="button"
                aria-pressed={soAbertos}
                onClick={() => setSoAbertos((v) => !v)}
                className={`inline-flex h-10 items-center rounded-full border px-4 text-xs font-medium transition-colors ${
                  soAbertos
                    ? "border-foreground bg-foreground text-background"
                    : "border-foreground/20 hover:border-foreground"
                }`}
              >
                Só abertos ({revisoes.filter(pedidoEmAberto).length})
              </button>
            )}
          </div>
          {revisoesVisiveis.length === 0 ? (
            <p className="mt-4 text-sm text-muted">
              {soAbertos
                ? "Nenhum pedido em aberto nesta entrega."
                : "Nenhum pedido ou aprovação registrado nesta entrega ainda."}
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-foreground/10 border-y border-foreground/10">
              {revisoesVisiveis.map((rev) => {
                const segundos =
                  rev.onde === "VIDEO" &&
                  entrega.formato !== "carrossel" &&
                  srcMidia
                    ? lerTempoVideo(rev.tempoOuSlide)
                    : null;
                return (
                <li key={rev.id} className="py-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs text-muted">
                      {rev.onde}
                      {rev.tempoOuSlide ? ` · ${rev.tempoOuSlide}` : ""}
                      {rev.ponto
                        ? ` (${rev.ponto.x}%, ${rev.ponto.y}%)`
                        : ""}{" "}
                      · {rev.assunto}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                        rev.situacao === "FEITO" || rev.situacao === "APROVADO"
                          ? "border border-emerald-700/30 text-emerald-800"
                          : rev.situacao === "DUVIDA"
                            ? "border border-amber-700/40 text-amber-900"
                            : "border border-foreground/15 text-muted"
                      }`}
                    >
                      {rev.situacao}
                    </span>
                  </div>
                  <p className="mt-1.5 text-foreground">{rev.pedido}</p>
                  {segundos !== null && (
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <button
                        type="button"
                        onClick={() => irParaTempo(segundos)}
                        className="inline-flex h-10 items-center rounded-full border border-foreground/20 px-4 text-xs font-medium transition-colors hover:border-foreground"
                      >
                        Ver no vídeo em {rev.tempoOuSlide}
                      </button>
                      {rev.versaoVista !== versaoMidiaNaTela && (
                        <span className="text-xs text-muted">
                          Pedido feito em outra versão: o ponto pode ter mudado.
                        </span>
                      )}
                    </div>
                  )}
                  <p className="mt-1 text-xs text-muted">
                    Por {rev.autorNome} em {formatarDataHora(rev.criadoEm)}
                  </p>

                  {rev.resposta && (
                    <div className="mt-3 border-l-2 border-foreground/40 pl-3.5 text-sm">
                      <p className="font-mono text-[11px] uppercase text-muted">
                        Resposta da edição
                      </p>
                      <p className="mt-0.5 text-foreground">{rev.resposta}</p>
                    </div>
                  )}
                </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
