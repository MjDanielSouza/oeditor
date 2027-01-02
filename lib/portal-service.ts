import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import {
  gravarEstadoDemo,
  lerEstadoDemo,
  type EstadoDemo,
} from "@/lib/demo-data";
import { extrairDriveId, normalizarPastaDrive } from "@/lib/drive";
import {
  criarProvedorGoogle,
  ehAmbienteLocal,
  firebaseConfigurado,
  obterAuth,
  obterDb,
} from "@/lib/firebase";
import {
  calcularVersaoLegenda,
  criarEntregaVazia,
  gerarCarimboVersao,
  LIMITES_JOB,
  proximoNumeroEntrega,
  sanitizarTextoCliente,
  type ContaUsuario,
  type ConviteEmail,
  type EntregaCliente,
  type FichaCliente,
  type JobCliente,
  type NivelConta,
  type RascunhoAjuste,
  type RevisaoEntrega,
  type SituacaoEntrega,
  type SituacaoRevisao,
} from "@/lib/portal-types";

export type ModoDemo = "deslogado" | "visitante" | "cliente" | "admin" | null;

export function obterModoDemoAtual(): ModoDemo {
  if (!ehAmbienteLocal() || typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const demo = params.get("demo");
  if (
    demo === "deslogado" ||
    demo === "visitante" ||
    demo === "cliente" ||
    demo === "admin"
  ) {
    return demo;
  }
  return null;
}

function timestampParaIso(valor: unknown): string | null {
  if (!valor) return null;
  if (typeof valor === "string") return valor;
  if (valor instanceof Timestamp) return valor.toDate().toISOString();
  if (
    typeof valor === "object" &&
    valor !== null &&
    "toDate" in valor &&
    typeof (valor as { toDate: () => Date }).toDate === "function"
  ) {
    return (valor as { toDate: () => Date }).toDate().toISOString();
  }
  return null;
}

function isoParaTimestampOuNull(ate: string | null): Timestamp | null {
  if (!ate || !ate.trim()) return null;
  const limpo = ate.trim();
  const data =
    limpo.length === 10 ? new Date(`${limpo}T23:59:59`) : new Date(limpo);
  if (Number.isNaN(data.getTime())) return null;
  return Timestamp.fromDate(data);
}

function mapearDocUsuario(uid: string, d: Record<string, unknown>): ContaUsuario {
  return {
    uid,
    email: String(d.email ?? ""),
    nome: String(d.nome ?? ""),
    foto: String(d.foto ?? ""),
    nivel: (d.nivel as NivelConta) ?? "visitante",
    clienteId: d.clienteId ? String(d.clienteId) : null,
    ate: timestampParaIso(d.ate),
    pedidoEm: timestampParaIso(d.pedido_em),
    empresaInformada: String(d.empresa_informada ?? ""),
    criadoEm: timestampParaIso(d.criado_em) ?? new Date().toISOString(),
    ultimoAcesso: timestampParaIso(d.ultimo_acesso) ?? new Date().toISOString(),
  };
}

function mapearDocCliente(id: string, d: Record<string, unknown>): FichaCliente {
  return {
    id,
    nome: String(d.nome ?? ""),
    responsavel: String(d.responsavel ?? ""),
    statusContrato:
      (d.statusContrato as FichaCliente["statusContrato"]) ?? "ativo",
    ate: timestampParaIso(d.ate),
    resumoContrato: String(d.resumoContrato ?? ""),
    avisoEditor: String(d.avisoEditor ?? ""),
    cronograma: Array.isArray(d.cronograma)
      ? (d.cronograma as FichaCliente["cronograma"])
      : [],
    linksUteis: Array.isArray(d.linksUteis)
      ? (d.linksUteis as FichaCliente["linksUteis"])
      : [],
    pastaEntradaUrl: String(d.pastaEntradaUrl ?? ""),
    atualizadoEm: timestampParaIso(d.atualizado_em) ?? new Date().toISOString(),
  };
}

function mapearDocEntrega(
  clienteId: string,
  id: string,
  d: Record<string, unknown>,
): EntregaCliente {
  const legendaPost = String(d.legendaPost ?? "");
  return {
    id,
    clienteId,
    numero: String(d.numero ?? "001"),
    titulo: String(d.titulo ?? ""),
    formato: (d.formato as EntregaCliente["formato"]) ?? "video_vertical",
    situacao: (d.situacao as EntregaCliente["situacao"]) ?? "RECEBIDO",
    previaUrl: String(d.previaUrl ?? ""),
    drivePreviaId: String(
      d.drivePreviaId ?? extrairDriveId(String(d.previaUrl ?? "")),
    ),
    altaUrl: String(d.altaUrl ?? ""),
    capaUrl: String(d.capaUrl ?? ""),
    slides: Array.isArray(d.slides)
      ? (d.slides as EntregaCliente["slides"])
      : [],
    legendaPost,
    versaoMidia: String(d.versaoMidia ?? "v1"),
    versaoLegenda: String(
      d.versaoLegenda ?? calcularVersaoLegenda(legendaPost),
    ),
    midiaAprovada: Boolean(d.midiaAprovada),
    midiaAprovadaVersao: d.midiaAprovadaVersao
      ? String(d.midiaAprovadaVersao)
      : null,
    legendaAprovada: Boolean(d.legendaAprovada),
    legendaAprovadaVersao: d.legendaAprovadaVersao
      ? String(d.legendaAprovadaVersao)
      : null,
    pendencias: Number(d.pendencias ?? 0),
    atualizadoEm: timestampParaIso(d.atualizado_em) ?? new Date().toISOString(),
  };
}

function mapearDocRevisao(
  id: string,
  d: Record<string, unknown>,
): RevisaoEntrega {
  return {
    id,
    tipo: (d.tipo as RevisaoEntrega["tipo"]) ?? "AJUSTE",
    onde: (d.onde as RevisaoEntrega["onde"]) ?? "VIDEO",
    tempoOuSlide: String(d.tempoOuSlide ?? ""),
    ponto:
      d.ponto && typeof d.ponto === "object"
        ? (d.ponto as { x: number; y: number })
        : null,
    assunto: (d.assunto as RevisaoEntrega["assunto"]) ?? "Geral",
    pedido: String(d.pedido ?? ""),
    versaoVista: String(d.versaoVista ?? ""),
    autorNome: String(d.autorNome ?? "Cliente"),
    situacao: (d.situacao as SituacaoRevisao) ?? "ABERTO",
    resposta: String(d.resposta ?? ""),
    criadoEm: timestampParaIso(d.criado_em) ?? new Date().toISOString(),
    respondidoEm: timestampParaIso(d.respondido_em),
  };
}

function mapearDocJob(
  clienteId: string,
  id: string,
  d: Record<string, unknown>,
): JobCliente {
  return {
    id,
    clienteId,
    titulo: String(d.titulo ?? ""),
    formato: (d.formato as JobCliente["formato"]) ?? "video_vertical",
    briefing: String(d.briefing ?? ""),
    dataDesejada: d.dataDesejada ? String(d.dataDesejada) : null,
    referencias: String(d.referencias ?? ""),
    situacao: (d.situacao as JobCliente["situacao"]) ?? "RASCUNHO",
    motivoRecusa: String(d.motivoRecusa ?? ""),
    entregaId: d.entregaId ? String(d.entregaId) : null,
    criadoEm: timestampParaIso(d.criado_em) ?? new Date().toISOString(),
    enviadoEm: timestampParaIso(d.enviado_em),
    respondidoEm: timestampParaIso(d.respondido_em),
  };
}

/** Devolve null se falhar: jobs fora do ar não podem derrubar entregas e aprovações. */
async function carregarJobs(clienteId: string): Promise<JobCliente[] | null> {
  const snap = await getDocs(
    query(
      collection(obterDb(), "clientes", clienteId, "jobs"),
      orderBy("criado_em", "desc"),
    ),
  ).catch((err) => {
    console.error("Falha ao ler os jobs:", err);
    return null;
  });
  if (!snap) return null;
  return snap.docs.map((d) =>
    mapearDocJob(clienteId, d.id, d.data() as Record<string, unknown>),
  );
}

async function sincronizarContaNoLogin(user: User): Promise<ContaUsuario> {
  const db = obterDb();
  const ref = doc(db, "usuarios", user.uid);
  const atual = await getDoc(ref);
  const perfilBase = {
    nome: user.displayName || "",
    foto: user.photoURL || "",
    ultimo_acesso: serverTimestamp(),
  };

  if (atual.exists()) {
    await updateDoc(ref, perfilBase);
    const recarregado = await getDoc(ref);
    return mapearDocUsuario(
      user.uid,
      (recarregado.data() ?? atual.data()) as Record<string, unknown>,
    );
  }

  // Primeiro acesso: confere se já existe um convite pré-aprovado pelo admin
  const emailLower = (user.email || "").toLowerCase().trim();
  let nivelInicial: NivelConta = "visitante";
  let clienteIdInicial: string | null = null;
  let ateInicial: Timestamp | null = null;

  if (emailLower) {
    try {
      const conviteRef = doc(db, "convites", emailLower);
      const conviteSnap = await getDoc(conviteRef);
      if (conviteSnap.exists()) {
        const c = conviteSnap.data();
        if (c.nivel === "cliente" || c.nivel === "admin") {
          nivelInicial = c.nivel;
          clienteIdInicial = c.clienteId ? String(c.clienteId) : null;
          ateInicial = (c.ate as Timestamp | null) ?? null;
        }
      }
    } catch (erro) {
      // Sem convite, a regra nega a leitura: segue como visitante. Falha de rede não pode
      // criar a conta, senão o convidado fica visitante e o convite não é mais lido.
      if ((erro as { code?: string }).code !== "permission-denied") throw erro;
    }
  }

  const novoDoc: Record<string, unknown> = {
    ...perfilBase,
    email: user.email || emailLower,
    nivel: nivelInicial,
    clienteId: clienteIdInicial,
    criado_em: serverTimestamp(),
    empresa_informada: "",
  };
  if (ateInicial) {
    novoDoc.ate = ateInicial;
  }

  await setDoc(ref, novoDoc);
  const criado = await getDoc(ref);
  return mapearDocUsuario(
    user.uid,
    (criado.data() ?? novoDoc) as Record<string, unknown>,
  );
}

export function iniciarObservadorDeConta(
  modoDemo: ModoDemo,
  aoMudar: (conta: ContaUsuario | null, erro?: string) => void,
): () => void {
  if (modoDemo) {
    let ativo = true;
    queueMicrotask(() => {
      if (!ativo) return;
      if (modoDemo === "deslogado") {
        aoMudar(null);
        return;
      }
      const estado = lerEstadoDemo();
      const uidAlvo =
        modoDemo === "admin"
          ? "demo-admin"
          : modoDemo === "cliente"
            ? "demo-cliente"
            : "demo-visitante";
      const conta = estado.usuarios.find((u) => u.uid === uidAlvo) ?? null;
      aoMudar(conta);
    });
    return () => {
      ativo = false;
    };
  }

  if (!firebaseConfigurado) {
    let ativo = true;
    queueMicrotask(() => {
      if (ativo) aoMudar(null);
    });
    return () => {
      ativo = false;
    };
  }

  const auth = obterAuth();
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      aoMudar(null);
      return;
    }
    try {
      const conta = await sincronizarContaNoLogin(user);
      aoMudar(conta);
    } catch (err) {
      aoMudar(
        null,
        err instanceof Error
          ? err.message
          : "Não foi possível carregar os dados da sua conta.",
      );
    }
  });
}

export async function entrarComContaGoogle(): Promise<void> {
  const auth = obterAuth();
  await signInWithPopup(auth, criarProvedorGoogle());
}

export async function sairDaSessao(): Promise<void> {
  if (firebaseConfigurado) {
    await signOut(obterAuth());
  }
}

export async function registrarPedidoDeAcesso(
  modoDemo: ModoDemo,
  uid: string,
  empresaInformada: string,
): Promise<ContaUsuario> {
  const empresaLimpa = sanitizarTextoCliente(empresaInformada).slice(0, 120);

  if (modoDemo) {
    const estado = lerEstadoDemo();
    const agora = new Date().toISOString();
    estado.usuarios = estado.usuarios.map((u) =>
      u.uid === uid
        ? { ...u, pedidoEm: agora, empresaInformada: empresaLimpa }
        : u,
    );
    gravarEstadoDemo(estado);
    return estado.usuarios.find((u) => u.uid === uid)!;
  }

  const db = obterDb();
  const ref = doc(db, "usuarios", uid);
  await updateDoc(ref, {
    pedido_em: serverTimestamp(),
    empresa_informada: empresaLimpa,
  });
  const snap = await getDoc(ref);
  return mapearDocUsuario(uid, snap.data() as Record<string, unknown>);
}

export type DadosPainelCliente = {
  ficha: FichaCliente;
  entregas: EntregaCliente[];
  revisoesPorEntrega: Record<string, RevisaoEntrega[]>;
  jobs: JobCliente[] | null; // null = a leitura falhou; o resto da página continua valendo
};

export async function carregarDadosDoCliente(
  modoDemo: ModoDemo,
  clienteId: string,
): Promise<DadosPainelCliente | null> {
  if (modoDemo) {
    const estado = lerEstadoDemo();
    const ficha = estado.clientes.find((c) => c.id === clienteId);
    if (!ficha) return null;
    const entregas = estado.entregas
      .filter((e) => e.clienteId === clienteId)
      .sort((a, b) => a.numero.localeCompare(b.numero));
    const revisoesPorEntrega: Record<string, RevisaoEntrega[]> = {};
    for (const entrega of entregas) {
      revisoesPorEntrega[entrega.id] =
        estado.revisoesPorEntrega[entrega.id] ?? [];
    }
    const jobs = estado.jobs
      .filter((j) => j.clienteId === clienteId)
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
    return { ficha, entregas, revisoesPorEntrega, jobs };
  }

  const db = obterDb();
  const clienteRef = doc(db, "clientes", clienteId);
  const clienteSnap = await getDoc(clienteRef);
  if (!clienteSnap.exists()) return null;

  const ficha = mapearDocCliente(
    clienteId,
    clienteSnap.data() as Record<string, unknown>,
  );

  const entregasQuery = query(
    collection(db, "clientes", clienteId, "entregas"),
    orderBy("numero", "asc"),
  );
  const entregasSnap = await getDocs(entregasQuery);
  const entregas = entregasSnap.docs.map((d) =>
    mapearDocEntrega(clienteId, d.id, d.data() as Record<string, unknown>),
  );

  const revisoesPorEntrega: Record<string, RevisaoEntrega[]> = {};
  await Promise.all(
    entregas.map(async (entrega) => {
      const revQuery = query(
        collection(
          db,
          "clientes",
          clienteId,
          "entregas",
          entrega.id,
          "revisoes",
        ),
        orderBy("criado_em", "asc"),
      );
      const revSnap = await getDocs(revQuery);
      revisoesPorEntrega[entrega.id] = revSnap.docs.map((r) =>
        mapearDocRevisao(r.id, r.data() as Record<string, unknown>),
      );
    }),
  );

  const jobs = await carregarJobs(clienteId);
  return { ficha, entregas, revisoesPorEntrega, jobs };
}

export type ResultadoAcaoVersao =
  | { ok: true }
  | { ok: false; motivo: "VERSAO_MUDOU"; mensagem: string };

// O histórico nunca guarda e-mail: as regras recusam nome com "@"
function nomeParaHistorico(nome: string): string {
  const limpo = sanitizarTextoCliente(nome || "")
    .replace(/\S*@\S*/g, "")
    .trim()
    .slice(0, 80);
  return limpo || "Cliente";
}

export async function enviarPedidosDeAjuste(params: {
  modoDemo: ModoDemo;
  clienteId: string;
  entregaId: string;
  versaoMidiaVista: string;
  versaoLegendaVista: string;
  autorNome: string;
  rascunhos: RascunhoAjuste[];
}): Promise<ResultadoAcaoVersao> {
  const {
    modoDemo,
    clienteId,
    entregaId,
    versaoMidiaVista,
    versaoLegendaVista,
    autorNome,
    rascunhos,
  } = params;

  if (rascunhos.length === 0) return { ok: true };
  const nomeSeguro = nomeParaHistorico(autorNome);

  if (modoDemo) {
    const estado = lerEstadoDemo();
    const entrega = estado.entregas.find(
      (e) => e.id === entregaId && e.clienteId === clienteId,
    );
    if (!entrega) throw new Error("Entrega não encontrada.");

    const mexeuMidia = rascunhos.some(
      (r) => r.onde === "VIDEO" || r.onde === "IMAGEM" || r.onde === "GERAL",
    );
    const mexeuLegenda = rascunhos.some((r) => r.onde === "LEGENDA");

    if (mexeuMidia && entrega.versaoMidia !== versaoMidiaVista) {
      return {
        ok: false,
        motivo: "VERSAO_MUDOU",
        mensagem:
          "Uma versão nova do arquivo acabou de entrar no painel. Atualizamos a prévia na tela e mantivemos seu rascunho salvo para você conferir antes de enviar.",
      };
    }
    if (mexeuLegenda && entrega.versaoLegenda !== versaoLegendaVista) {
      return {
        ok: false,
        motivo: "VERSAO_MUDOU",
        mensagem:
          "A legenda foi atualizada pela edição enquanto você escrevia. Recarregamos o texto novo sem apagar seu rascunho.",
      };
    }

    const agora = new Date().toISOString();
    const listaAtual = estado.revisoesPorEntrega[entregaId] ?? [];
    const novas: RevisaoEntrega[] = rascunhos.map((r, i) => ({
      id: `rev-${Date.now()}-${i}`,
      tipo: "AJUSTE",
      onde: r.onde,
      tempoOuSlide: r.tempoOuSlide,
      ponto: r.ponto,
      assunto: r.assunto,
      pedido: sanitizarTextoCliente(r.pedido),
      versaoVista: r.versaoVista, // a versão que estava na tela ao escrever
      autorNome: nomeSeguro,
      situacao: "ABERTO",
      resposta: "",
      criadoEm: agora,
      respondidoEm: null,
    }));

    const todas = [...listaAtual, ...novas];
    estado.revisoesPorEntrega[entregaId] = todas;
    const abertas = todas.filter(
      (rev) => rev.situacao === "ABERTO" || rev.situacao === "DUVIDA",
    ).length;

    estado.entregas = estado.entregas.map((e) =>
      e.id === entregaId
        ? {
            ...e,
            situacao: "AJUSTAR",
            midiaAprovada: mexeuMidia ? false : e.midiaAprovada,
            midiaAprovadaVersao: mexeuMidia ? null : e.midiaAprovadaVersao,
            legendaAprovada: mexeuLegenda ? false : e.legendaAprovada,
            legendaAprovadaVersao: mexeuLegenda
              ? null
              : e.legendaAprovadaVersao,
            pendencias: abertas,
            atualizadoEm: agora,
          }
        : e,
    );

    gravarEstadoDemo(estado);
    return { ok: true };
  }

  const db = obterDb();
  const entregaRef = doc(db, "clientes", clienteId, "entregas", entregaId);
  const mexeuMidia = rascunhos.some(
    (r) => r.onde === "VIDEO" || r.onde === "IMAGEM" || r.onde === "GERAL",
  );
  const mexeuLegenda = rascunhos.some((r) => r.onde === "LEGENDA");

  const resultado = await runTransaction(
    db,
    async (tx): Promise<ResultadoAcaoVersao> => {
      const snap = await tx.get(entregaRef);
      if (!snap.exists()) throw new Error("Entrega não encontrada.");
      const atual = mapearDocEntrega(
        clienteId,
        entregaId,
        snap.data() as Record<string, unknown>,
      );

      if (mexeuMidia && atual.versaoMidia !== versaoMidiaVista) {
        return {
          ok: false,
          motivo: "VERSAO_MUDOU",
          mensagem:
            "Uma versão nova do arquivo acabou de entrar no painel. Atualizamos a prévia na tela e mantivemos seu rascunho salvo para você conferir antes de enviar.",
        };
      }
      if (mexeuLegenda && atual.versaoLegenda !== versaoLegendaVista) {
        return {
          ok: false,
          motivo: "VERSAO_MUDOU",
          mensagem:
            "A legenda foi atualizada pela edição enquanto você escrevia. Recarregamos o texto novo sem apagar seu rascunho.",
        };
      }

      for (const r of rascunhos) {
        const revRef = doc(
          collection(
            db,
            "clientes",
            clienteId,
            "entregas",
            entregaId,
            "revisoes",
          ),
        );
        tx.set(revRef, {
          tipo: "AJUSTE",
          onde: r.onde,
          tempoOuSlide: r.tempoOuSlide,
          ponto: r.ponto,
          assunto: r.assunto,
          pedido: sanitizarTextoCliente(r.pedido),
          versaoVista: r.versaoVista,
          autorNome: nomeSeguro,
          situacao: "ABERTO",
          resposta: "",
          criado_em: serverTimestamp(),
          respondido_em: null,
        });
      }

      tx.update(entregaRef, {
        situacao: "AJUSTAR",
        midiaAprovada: mexeuMidia ? false : atual.midiaAprovada,
        midiaAprovadaVersao: mexeuMidia ? null : atual.midiaAprovadaVersao,
        legendaAprovada: mexeuLegenda ? false : atual.legendaAprovada,
        legendaAprovadaVersao: mexeuLegenda
          ? null
          : atual.legendaAprovadaVersao,
        pendencias: atual.pendencias + rascunhos.length,
        atualizado_em: serverTimestamp(),
      });

      return { ok: true };
    },
  );

  return resultado;
}

export async function aprovarEntregaCliente(params: {
  modoDemo: ModoDemo;
  clienteId: string;
  entregaId: string;
  alvo: "MIDIA" | "LEGENDA" | "AMBOS";
  versaoMidiaVista: string;
  versaoLegendaVista: string;
  autorNome: string;
}): Promise<ResultadoAcaoVersao> {
  const {
    modoDemo,
    clienteId,
    entregaId,
    alvo,
    versaoMidiaVista,
    versaoLegendaVista,
    autorNome,
  } = params;
  const nomeSeguro = nomeParaHistorico(autorNome);
  const aprovaMidia = alvo === "MIDIA" || alvo === "AMBOS";
  const aprovaLegenda = alvo === "LEGENDA" || alvo === "AMBOS";

  if (modoDemo) {
    const estado = lerEstadoDemo();
    const entrega = estado.entregas.find(
      (e) => e.id === entregaId && e.clienteId === clienteId,
    );
    if (!entrega) throw new Error("Entrega não encontrada.");

    if (aprovaMidia && entrega.versaoMidia !== versaoMidiaVista) {
      return {
        ok: false,
        motivo: "VERSAO_MUDOU",
        mensagem:
          "O arquivo da prévia mudou desde que você abriu esta tela. Carregamos a versão nova para você assistir antes de aprovar.",
      };
    }
    if (aprovaLegenda && entrega.versaoLegenda !== versaoLegendaVista) {
      return {
        ok: false,
        motivo: "VERSAO_MUDOU",
        mensagem:
          "O texto da legenda foi atualizado recentemente. Confira a versão nova na tela antes de confirmar a aprovação.",
      };
    }

    const agora = new Date().toISOString();
    const revisoesAtuais = (estado.revisoesPorEntrega[entregaId] ?? []).map(
      (rev) => {
        if (
          rev.tipo === "AJUSTE" &&
          (rev.situacao === "ABERTO" || rev.situacao === "DUVIDA")
        ) {
          if (aprovaMidia && rev.onde !== "LEGENDA") {
            return { ...rev, situacao: "ENCERRADO" as const };
          }
          if (aprovaLegenda && rev.onde === "LEGENDA") {
            return { ...rev, situacao: "ENCERRADO" as const };
          }
        }
        return rev;
      },
    );

    revisoesAtuais.push({
      id: `rev-apr-${Date.now()}`,
      tipo: "APROVACAO",
      onde:
        alvo === "AMBOS" ? "GERAL" : alvo === "MIDIA" ? "VIDEO" : "LEGENDA",
      tempoOuSlide: "",
      ponto: null,
      assunto: alvo === "LEGENDA" ? "Legenda do post" : "Geral",
      pedido:
        alvo === "AMBOS"
          ? "Mídia e legenda aprovadas."
          : alvo === "MIDIA"
            ? "Mídia aprovada."
            : "Legenda aprovada.",
      versaoVista:
        alvo === "LEGENDA" ? versaoLegendaVista : versaoMidiaVista,
      autorNome: nomeSeguro,
      situacao: "APROVADO",
      resposta: "",
      criadoEm: agora,
      respondidoEm: null,
    });

    estado.revisoesPorEntrega[entregaId] = revisoesAtuais;
    const abertasRestantes = revisoesAtuais.filter(
      (r) => r.situacao === "ABERTO" || r.situacao === "DUVIDA",
    ).length;

    const temLegenda = Boolean(entrega.legendaPost.trim());
    const novaMidiaAprovada = aprovaMidia ? true : entrega.midiaAprovada;
    const novaLegendaAprovada = aprovaLegenda
      ? true
      : !temLegenda || entrega.legendaAprovada;
    const tudoPronto = novaMidiaAprovada && novaLegendaAprovada;

    estado.entregas = estado.entregas.map((e) =>
      e.id === entregaId
        ? {
            ...e,
            midiaAprovada: novaMidiaAprovada,
            midiaAprovadaVersao: aprovaMidia
              ? versaoMidiaVista
              : e.midiaAprovadaVersao,
            legendaAprovada: aprovaLegenda ? true : e.legendaAprovada,
            legendaAprovadaVersao: aprovaLegenda
              ? versaoLegendaVista
              : e.legendaAprovadaVersao,
            pendencias: abertasRestantes,
            situacao: tudoPronto ? "PRONTO" : e.situacao,
            atualizadoEm: agora,
          }
        : e,
    );

    gravarEstadoDemo(estado);
    return { ok: true };
  }

  const db = obterDb();
  const entregaRef = doc(db, "clientes", clienteId, "entregas", entregaId);
  const revCol = collection(
    db,
    "clientes",
    clienteId,
    "entregas",
    entregaId,
    "revisoes",
  );
  const revSnap = await getDocs(revCol);

  return runTransaction(db, async (tx): Promise<ResultadoAcaoVersao> => {
    const snap = await tx.get(entregaRef);
    if (!snap.exists()) throw new Error("Entrega não encontrada.");
    const atual = mapearDocEntrega(
      clienteId,
      entregaId,
      snap.data() as Record<string, unknown>,
    );

    if (aprovaMidia && atual.versaoMidia !== versaoMidiaVista) {
      return {
        ok: false,
        motivo: "VERSAO_MUDOU",
        mensagem:
          "O arquivo da prévia mudou desde que você abriu esta tela. Carregamos a versão nova para você assistir antes de aprovar.",
      };
    }
    if (aprovaLegenda && atual.versaoLegenda !== versaoLegendaVista) {
      return {
        ok: false,
        motivo: "VERSAO_MUDOU",
        mensagem:
          "O texto da legenda foi atualizado recentemente. Confira a versão nova na tela antes de confirmar a aprovação.",
      };
    }

    let abertasRestantes = 0;
    for (const docRev of revSnap.docs) {
      const r = mapearDocRevisao(
        docRev.id,
        docRev.data() as Record<string, unknown>,
      );
      if (
        r.tipo === "AJUSTE" &&
        (r.situacao === "ABERTO" || r.situacao === "DUVIDA")
      ) {
        const encerrar =
          (aprovaMidia && r.onde !== "LEGENDA") ||
          (aprovaLegenda && r.onde === "LEGENDA");
        if (encerrar) {
          tx.update(docRev.ref, { situacao: "ENCERRADO" });
        } else {
          abertasRestantes += 1;
        }
      }
    }

    const novaAprRef = doc(revCol);
    tx.set(novaAprRef, {
      tipo: "APROVACAO",
      onde:
        alvo === "AMBOS" ? "GERAL" : alvo === "MIDIA" ? "VIDEO" : "LEGENDA",
      tempoOuSlide: "",
      ponto: null,
      assunto: alvo === "LEGENDA" ? "Legenda do post" : "Geral",
      pedido:
        alvo === "AMBOS"
          ? "Mídia e legenda aprovadas."
          : alvo === "MIDIA"
            ? "Mídia aprovada."
            : "Legenda aprovada.",
      versaoVista:
        alvo === "LEGENDA" ? versaoLegendaVista : versaoMidiaVista,
      autorNome: nomeSeguro,
      situacao: "APROVADO",
      resposta: "",
      criado_em: serverTimestamp(),
      respondido_em: null,
    });

    const temLegenda = Boolean(atual.legendaPost.trim());
    const novaMidiaAprovada = aprovaMidia ? true : atual.midiaAprovada;
    const novaLegendaAprovada = aprovaLegenda
      ? true
      : !temLegenda || atual.legendaAprovada;
    const tudoPronto = novaMidiaAprovada && novaLegendaAprovada;

    tx.update(entregaRef, {
      midiaAprovada: novaMidiaAprovada,
      midiaAprovadaVersao: aprovaMidia
        ? versaoMidiaVista
        : atual.midiaAprovadaVersao,
      legendaAprovada: aprovaLegenda ? true : atual.legendaAprovada,
      legendaAprovadaVersao: aprovaLegenda
        ? versaoLegendaVista
        : atual.legendaAprovadaVersao,
      pendencias: abertasRestantes,
      situacao: tudoPronto ? "PRONTO" : atual.situacao,
      atualizado_em: serverTimestamp(),
    });

    return { ok: true };
  });
}

export type ConteudoJob = Pick<
  JobCliente,
  "titulo" | "formato" | "briefing" | "dataDesejada" | "referencias"
>;

const JOB_JA_ENVIADO =
  "Este job já foi enviado e não pode mais ser alterado. Atualize a página para ver a situação.";

function limparConteudoJob(c: ConteudoJob): ConteudoJob {
  const conteudo: ConteudoJob = {
    titulo: c.titulo.trim().slice(0, LIMITES_JOB.titulo),
    formato: c.formato,
    briefing: c.briefing.trim().slice(0, LIMITES_JOB.briefing),
    dataDesejada: c.dataDesejada || null,
    referencias: c.referencias.trim().slice(0, LIMITES_JOB.referencias),
  };
  if (!conteudo.titulo) throw new Error("Dê um título ao job.");
  return conteudo;
}

/** Cria ou atualiza o rascunho. O `jobId` nasce na tela: salvar de novo nunca duplica. */
export async function salvarRascunhoJob(params: {
  modoDemo: ModoDemo;
  clienteId: string;
  jobId: string;
  conteudo: ConteudoJob;
}): Promise<void> {
  const { modoDemo, clienteId, jobId } = params;
  const conteudo = limparConteudoJob(params.conteudo);

  if (modoDemo) {
    const estado = lerEstadoDemo();
    const atual = estado.jobs.find((j) => j.id === jobId);
    if (atual && atual.situacao !== "RASCUNHO") throw new Error(JOB_JA_ENVIADO);
    const final: JobCliente = {
      id: jobId,
      clienteId,
      situacao: "RASCUNHO",
      motivoRecusa: "",
      entregaId: null,
      criadoEm: atual?.criadoEm ?? new Date().toISOString(),
      enviadoEm: null,
      respondidoEm: null,
      ...conteudo,
    };
    estado.jobs = [...estado.jobs.filter((j) => j.id !== jobId), final];
    gravarEstadoDemo(estado);
    return;
  }

  const db = obterDb();
  const ref = doc(db, "clientes", clienteId, "jobs", jobId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) {
      tx.set(ref, {
        ...conteudo,
        situacao: "RASCUNHO",
        criado_em: serverTimestamp(),
      });
      return;
    }
    if (snap.data().situacao !== "RASCUNHO") throw new Error(JOB_JA_ENVIADO);
    tx.update(ref, conteudo);
  });
}

/** Salva o rascunho e passa para ENVIADO. As regras só aceitam envio de um rascunho já gravado. */
export async function enviarJob(params: {
  modoDemo: ModoDemo;
  clienteId: string;
  jobId: string;
  conteudo: ConteudoJob;
}): Promise<void> {
  const { modoDemo, clienteId, jobId, conteudo } = params;
  if (!conteudo.briefing.trim()) {
    throw new Error("Escreva o que você precisa antes de enviar.");
  }
  await salvarRascunhoJob(params);

  if (modoDemo) {
    const estado = lerEstadoDemo();
    const agora = new Date().toISOString();
    estado.jobs = estado.jobs.map((j) =>
      j.id === jobId ? { ...j, situacao: "ENVIADO", enviadoEm: agora } : j,
    );
    gravarEstadoDemo(estado);
    return;
  }

  await updateDoc(doc(obterDb(), "clientes", clienteId, "jobs", jobId), {
    situacao: "ENVIADO",
    enviado_em: serverTimestamp(),
  });
}

// ============================================================================
// OPERAÇÕES DO PAINEL ADMINISTRATIVO (DANIEL)
// ============================================================================

export async function carregarPanoramaAdmin(
  modoDemo: ModoDemo,
): Promise<EstadoDemo> {
  if (modoDemo) {
    return lerEstadoDemo();
  }

  const db = obterDb();
  const [usuariosSnap, convitesSnap, clientesSnap] = await Promise.all([
    getDocs(collection(db, "usuarios")),
    getDocs(collection(db, "convites")),
    getDocs(collection(db, "clientes")),
  ]);

  const usuarios = usuariosSnap.docs.map((d) =>
    mapearDocUsuario(d.id, d.data() as Record<string, unknown>),
  );
  const convites: ConviteEmail[] = convitesSnap.docs.map((d) => {
    const data = d.data();
    return {
      email: d.id,
      nivel: data.nivel === "admin" ? "admin" : "cliente",
      clienteId: data.clienteId ? String(data.clienteId) : null,
      ate: timestampParaIso(data.ate),
      criadoEm: timestampParaIso(data.criado_em) ?? new Date().toISOString(),
    };
  });
  const clientes = clientesSnap.docs.map((d) =>
    mapearDocCliente(d.id, d.data() as Record<string, unknown>),
  );

  const entregas: EntregaCliente[] = [];
  const revisoesPorEntrega: Record<string, RevisaoEntrega[]> = {};
  const jobs: JobCliente[] = [];
  let falhaAoLerJobs = false;

  for (const cliente of clientes) {
    const jobsDoCliente = await carregarJobs(cliente.id);
    if (jobsDoCliente) jobs.push(...jobsDoCliente);
    else falhaAoLerJobs = true;
    const entSnap = await getDocs(
      query(
        collection(db, "clientes", cliente.id, "entregas"),
        orderBy("numero", "asc"),
      ),
    );
    for (const entDoc of entSnap.docs) {
      const entrega = mapearDocEntrega(
        cliente.id,
        entDoc.id,
        entDoc.data() as Record<string, unknown>,
      );
      entregas.push(entrega);

      const revSnap = await getDocs(
        query(
          collection(
            db,
            "clientes",
            cliente.id,
            "entregas",
            entrega.id,
            "revisoes",
          ),
          orderBy("criado_em", "asc"),
        ),
      );
      revisoesPorEntrega[entrega.id] = revSnap.docs.map((r) =>
        mapearDocRevisao(r.id, r.data() as Record<string, unknown>),
      );
    }
  }

  return {
    usuarios,
    convites,
    clientes,
    entregas,
    revisoesPorEntrega,
    jobs,
    falhaAoLerJobs,
  };
}

export async function atualizarPermissaoUsuarioAdmin(params: {
  modoDemo: ModoDemo;
  uid: string;
  nivel: NivelConta;
  clienteId: string | null;
  ate: string | null;
}): Promise<void> {
  const { modoDemo, uid, nivel, clienteId, ate } = params;
  const clienteFinal = nivel === "cliente" ? clienteId : null;

  if (modoDemo) {
    const estado = lerEstadoDemo();
    estado.usuarios = estado.usuarios.map((u) =>
      u.uid === uid
        ? { ...u, nivel, clienteId: clienteFinal, ate: ate || null }
        : u,
    );
    gravarEstadoDemo(estado);
    return;
  }

  const db = obterDb();
  await updateDoc(doc(db, "usuarios", uid), {
    nivel,
    clienteId: clienteFinal,
    ate: isoParaTimestampOuNull(ate),
  });
}

export async function salvarConvitePorEmailAdmin(params: {
  modoDemo: ModoDemo;
  email: string;
  nivel: "cliente" | "admin";
  clienteId: string | null;
  ate: string | null;
}): Promise<void> {
  const emailLower = params.email.toLowerCase().trim();
  if (!emailLower || !emailLower.includes("@")) {
    throw new Error("Informe um e-mail válido.");
  }
  const clienteFinal = params.nivel === "cliente" ? params.clienteId : null;

  if (params.modoDemo) {
    const estado = lerEstadoDemo();
    const existente = estado.convites.find((c) => c.email === emailLower);
    const novo: ConviteEmail = {
      email: emailLower,
      nivel: params.nivel,
      clienteId: clienteFinal,
      ate: params.ate || null,
      criadoEm: existente?.criadoEm ?? new Date().toISOString(),
    };
    estado.convites = [
      ...estado.convites.filter((c) => c.email !== emailLower),
      novo,
    ];
    gravarEstadoDemo(estado);
    return;
  }

  const db = obterDb();
  await setDoc(doc(db, "convites", emailLower), {
    email: emailLower,
    nivel: params.nivel,
    clienteId: clienteFinal,
    ate: isoParaTimestampOuNull(params.ate),
    criado_em: serverTimestamp(),
  });
}

export async function removerConviteAdmin(
  modoDemo: ModoDemo,
  email: string,
): Promise<void> {
  const emailLower = email.toLowerCase().trim();
  if (modoDemo) {
    const estado = lerEstadoDemo();
    estado.convites = estado.convites.filter((c) => c.email !== emailLower);
    gravarEstadoDemo(estado);
    return;
  }
  await deleteDoc(doc(obterDb(), "convites", emailLower));
}

export async function salvarFichaClienteAdmin(
  modoDemo: ModoDemo,
  ficha: FichaCliente,
): Promise<void> {
  const slug =
    ficha.id.trim() ||
    ficha.nome
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  if (!slug) throw new Error("Informe o nome do cliente.");
  // Ficha nova não pode cair em cima de outra: o cliente novo herdaria as entregas da antiga.
  const fichaNova = !ficha.id.trim();
  const jaExiste = "Já existe um cliente com esse nome. Mude o nome ou edite a ficha que já existe.";

  const agora = new Date().toISOString();
  const pastaEntradaUrl = normalizarPastaDrive(ficha.pastaEntradaUrl);
  if (ficha.pastaEntradaUrl.trim() && !pastaEntradaUrl) {
    throw new Error(
      "A pasta de entrada precisa ser o link de uma pasta do Google Drive (drive.google.com/drive/folders/…).",
    );
  }
  const fichaFinal: FichaCliente = {
    ...ficha,
    id: slug,
    pastaEntradaUrl,
    atualizadoEm: agora,
  };

  if (modoDemo) {
    const estado = lerEstadoDemo();
    const existe = estado.clientes.some((c) => c.id === slug);
    if (fichaNova && existe) throw new Error(jaExiste);
    estado.clientes = existe
      ? estado.clientes.map((c) => (c.id === slug ? fichaFinal : c))
      : [...estado.clientes, fichaFinal];
    gravarEstadoDemo(estado);
    return;
  }

  const db = obterDb();
  if (fichaNova && (await getDoc(doc(db, "clientes", slug))).exists()) {
    throw new Error(jaExiste);
  }
  await setDoc(doc(db, "clientes", slug), {
    nome: fichaFinal.nome,
    responsavel: fichaFinal.responsavel,
    statusContrato: fichaFinal.statusContrato,
    ate: isoParaTimestampOuNull(fichaFinal.ate),
    resumoContrato: fichaFinal.resumoContrato,
    avisoEditor: fichaFinal.avisoEditor,
    cronograma: fichaFinal.cronograma,
    linksUteis: fichaFinal.linksUteis,
    pastaEntradaUrl: fichaFinal.pastaEntradaUrl,
    atualizado_em: serverTimestamp(),
  });
}

/**
 * Junta o formulário do admin com o que está gravado agora. Aprovações e pendências vêm sempre
 * do banco, porque o cliente pode ter respondido com o formulário aberto. A aprovação só cai
 * quando a mídia ou a legenda muda de verdade.
 */
function mesclarEntregaAdmin(
  form: EntregaCliente,
  atual: EntregaCliente | null,
  situacaoAoAbrir: SituacaoEntrega,
): EntregaCliente {
  const versaoLegenda = calcularVersaoLegenda(form.legendaPost);
  const base: EntregaCliente = {
    ...form,
    // Com um link informado, o id vem sempre dele: o id antigo tocaria o vídeo anterior
    drivePreviaId: form.previaUrl.trim()
      ? extrairDriveId(form.previaUrl)
      : form.drivePreviaId,
    versaoLegenda,
    atualizadoEm: new Date().toISOString(),
  };
  if (!atual) return base;

  const urlsDosSlides = (e: EntregaCliente) =>
    e.slides.map((s) => s.url).join("\n");
  const slidesMudaram = urlsDosSlides(atual) !== urlsDosSlides(form);
  const arquivoMudou =
    atual.previaUrl !== form.previaUrl ||
    atual.altaUrl !== form.altaUrl ||
    slidesMudaram;
  const midiaMudou = arquivoMudou || atual.versaoMidia !== form.versaoMidia;
  const legendaMudou = atual.versaoLegenda !== versaoLegenda;
  const adminMexeuNaSituacao = form.situacao !== situacaoAoAbrir;
  const jaFechada =
    atual.situacao === "PRONTO" || atual.situacao === "PUBLICADO";
  // Em ajuste só volta para o cliente com prévia nova, ou legenda nova se a mídia já está aprovada
  const ajusteEntregue =
    atual.situacao === "AJUSTAR" &&
    (atual.previaUrl !== form.previaUrl ||
      slidesMudaram ||
      atual.versaoMidia !== form.versaoMidia ||
      (legendaMudou && atual.midiaAprovada && !midiaMudou));
  // Arquivo trocado com o mesmo carimbo ganha carimbo novo: quem está com a tela antiga
  // aberta não consegue aprovar o arquivo novo, porque a regra confere o carimbo
  const versaoMidia =
    arquivoMudou && atual.versaoMidia === form.versaoMidia
      ? gerarCarimboVersao("arquivo trocado")
      : form.versaoMidia;

  return {
    ...base,
    versaoMidia,
    // Mesmos links: regrava os slides como estão, senão a regra veria os slides como trocados
    slides: slidesMudaram ? form.slides : atual.slides,
    // Trocou mídia ou legenda de uma entrega já fechada sem escolher a situação: volta para conferência
    situacao: adminMexeuNaSituacao
      ? form.situacao
      : ajusteEntregue || (jaFechada && (midiaMudou || legendaMudou))
        ? "CONFERIR"
        : atual.situacao,
    midiaAprovada: midiaMudou ? false : atual.midiaAprovada,
    midiaAprovadaVersao: midiaMudou ? null : atual.midiaAprovadaVersao,
    legendaAprovada: legendaMudou ? false : atual.legendaAprovada,
    legendaAprovadaVersao: legendaMudou ? null : atual.legendaAprovadaVersao,
    pendencias: atual.pendencias,
  };
}

function camposDaEntrega(e: EntregaCliente) {
  return {
    numero: e.numero,
    titulo: e.titulo,
    formato: e.formato,
    situacao: e.situacao,
    previaUrl: e.previaUrl,
    drivePreviaId: e.drivePreviaId,
    altaUrl: e.altaUrl,
    capaUrl: e.capaUrl,
    slides: e.slides,
    legendaPost: e.legendaPost,
    versaoMidia: e.versaoMidia,
    versaoLegenda: e.versaoLegenda,
    midiaAprovada: e.midiaAprovada,
    midiaAprovadaVersao: e.midiaAprovadaVersao,
    legendaAprovada: e.legendaAprovada,
    legendaAprovadaVersao: e.legendaAprovadaVersao,
    pendencias: e.pendencias,
    atualizado_em: serverTimestamp(),
  };
}

/** Salva e devolve a entrega como ficou gravada, já com `id`. */
export async function salvarEntregaAdmin(
  modoDemo: ModoDemo,
  entrega: EntregaCliente,
  situacaoAoAbrir: SituacaoEntrega,
): Promise<EntregaCliente> {
  if (modoDemo) {
    const estado = lerEstadoDemo();
    const id =
      entrega.id || `${entrega.clienteId}-${entrega.numero}-${Date.now()}`;
    const atual = estado.entregas.find((e) => e.id === id) ?? null;
    const final = mesclarEntregaAdmin(
      { ...entrega, id },
      atual,
      situacaoAoAbrir,
    );
    estado.entregas = atual
      ? estado.entregas.map((e) => (e.id === id ? final : e))
      : [...estado.entregas, final];
    gravarEstadoDemo(estado);
    return final;
  }

  const db = obterDb();
  const id =
    entrega.id ||
    `${entrega.numero.padStart(3, "0")}-${Date.now().toString(36)}`;
  const ref = doc(db, "clientes", entrega.clienteId, "entregas", id);

  // Transação: se o cliente aprovar durante o salvamento, o Firestore refaz com o dado novo
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const atual = snap.exists()
      ? mapearDocEntrega(
          entrega.clienteId,
          id,
          snap.data() as Record<string, unknown>,
        )
      : null;
    const final = mesclarEntregaAdmin(
      { ...entrega, id },
      atual,
      situacaoAoAbrir,
    );
    tx.set(ref, camposDaEntrega(final));
    return final;
  });
}

const JOB_FORA_DA_FILA =
  "Este job não está mais na fila. Atualize a página para ver a situação.";

function entregaDoJob(job: JobCliente, numero: string): EntregaCliente {
  return {
    ...criarEntregaVazia(job.clienteId, numero),
    id: `job-${job.id}`, // id fixo: o mesmo job nunca gera duas entregas
    titulo: job.titulo,
    formato: job.formato,
    situacao: "RECEBIDO",
    versaoMidia: "em-preparacao",
  };
}

/** Aceita o job e cria a entrega ligada a ele. Repetir a chamada não cria outra. */
export async function aceitarJobAdmin(
  modoDemo: ModoDemo,
  clienteId: string,
  jobId: string,
): Promise<void> {
  if (modoDemo) {
    const estado = lerEstadoDemo();
    const job = estado.jobs.find((j) => j.id === jobId);
    if (job?.situacao === "ACEITO") return;
    if (job?.situacao !== "ENVIADO") throw new Error(JOB_FORA_DA_FILA);
    const entrega = entregaDoJob(
      job,
      proximoNumeroEntrega(
        estado.entregas.filter((e) => e.clienteId === clienteId),
      ),
    );
    const respondidoEm = new Date().toISOString();
    estado.entregas = [...estado.entregas, entrega];
    estado.jobs = estado.jobs.map((j) =>
      j.id === jobId
        ? { ...j, situacao: "ACEITO", entregaId: entrega.id, respondidoEm }
        : j,
    );
    gravarEstadoDemo(estado);
    return;
  }

  const db = obterDb();
  const jobRef = doc(db, "clientes", clienteId, "jobs", jobId);
  const entregasCol = collection(db, "clientes", clienteId, "entregas");
  // ponytail: o número é lido fora da transação (o SDK web não consulta lista dentro dela).
  // Dois admins aceitando jobs diferentes no mesmo segundo podem repetir o número; se um dia
  // houver mais de um admin, guardar um contador em clientes/{id}
  const numero = proximoNumeroEntrega(
    (await getDocs(entregasCol)).docs.map((d) => ({
      numero: String(d.data().numero ?? ""),
    })),
  );

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(jobRef);
    if (!snap.exists()) throw new Error(JOB_FORA_DA_FILA);
    const job = mapearDocJob(
      clienteId,
      jobId,
      snap.data() as Record<string, unknown>,
    );
    if (job.situacao === "ACEITO") return;
    if (job.situacao !== "ENVIADO") throw new Error(JOB_FORA_DA_FILA);
    const entrega = entregaDoJob(job, numero);
    tx.set(doc(entregasCol, entrega.id), camposDaEntrega(entrega));
    tx.update(jobRef, {
      situacao: "ACEITO",
      entregaId: entrega.id,
      respondido_em: serverTimestamp(),
    });
  }).catch(async (err) => {
    // Dois aceites ao mesmo tempo: a regra recusa o segundo. Se o job já ficou ACEITO, está feito
    const snap = await getDoc(jobRef);
    if (snap.data()?.situacao !== "ACEITO") throw err;
  });
}

export async function recusarJobAdmin(
  modoDemo: ModoDemo,
  clienteId: string,
  jobId: string,
  motivo: string,
): Promise<void> {
  const motivoRecusa = motivo.trim().slice(0, LIMITES_JOB.motivoRecusa);
  if (!motivoRecusa) throw new Error("Escreva o motivo para o cliente ler.");

  if (modoDemo) {
    const estado = lerEstadoDemo();
    if (estado.jobs.find((j) => j.id === jobId)?.situacao !== "ENVIADO") {
      throw new Error(JOB_FORA_DA_FILA);
    }
    const respondidoEm = new Date().toISOString();
    estado.jobs = estado.jobs.map((j) =>
      j.id === jobId
        ? { ...j, situacao: "RECUSADO", motivoRecusa, respondidoEm }
        : j,
    );
    gravarEstadoDemo(estado);
    return;
  }

  const db = obterDb();
  const jobRef = doc(db, "clientes", clienteId, "jobs", jobId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(jobRef);
    if (snap.data()?.situacao !== "ENVIADO") throw new Error(JOB_FORA_DA_FILA);
    tx.update(jobRef, {
      situacao: "RECUSADO",
      motivoRecusa,
      respondido_em: serverTimestamp(),
    });
  });
}

export async function responderRevisaoAdmin(params: {
  modoDemo: ModoDemo;
  clienteId: string;
  entregaId: string;
  revisaoId: string;
  situacao: "FEITO" | "DUVIDA" | "ENCERRADO" | "ABERTO";
  resposta: string;
}): Promise<void> {
  const { modoDemo, clienteId, entregaId, revisaoId, situacao, resposta } =
    params;
  const agora = new Date().toISOString();

  if (modoDemo) {
    const estado = lerEstadoDemo();
    const lista = (estado.revisoesPorEntrega[entregaId] ?? []).map((r) =>
      r.id === revisaoId
        ? { ...r, situacao, resposta: resposta.trim(), respondidoEm: agora }
        : r,
    );
    estado.revisoesPorEntrega[entregaId] = lista;
    const abertas = lista.filter(
      (r) => r.situacao === "ABERTO" || r.situacao === "DUVIDA",
    ).length;

    estado.entregas = estado.entregas.map((e) =>
      e.id === entregaId
        ? {
            ...e,
            pendencias: abertas,
            atualizadoEm: agora,
          }
        : e,
    );
    gravarEstadoDemo(estado);
    return;
  }

  const db = obterDb();
  const revRef = doc(
    db,
    "clientes",
    clienteId,
    "entregas",
    entregaId,
    "revisoes",
    revisaoId,
  );
  await updateDoc(revRef, {
    situacao,
    resposta: resposta.trim(),
    respondido_em: serverTimestamp(),
  });

  const todasSnap = await getDocs(
    collection(db, "clientes", clienteId, "entregas", entregaId, "revisoes"),
  );
  const abertas = todasSnap.docs.filter((d) => {
    const s = d.data().situacao;
    return s === "ABERTO" || s === "DUVIDA";
  }).length;

  // Responder não muda a situação: o corte na tela ainda é o antigo. Quem devolve a
  // entrega para o cliente aprovar é a versão nova (mesclarEntregaAdmin) ou o admin
  const entregaRef = doc(db, "clientes", clienteId, "entregas", entregaId);
  await updateDoc(entregaRef, {
    pendencias: abertas,
    atualizado_em: serverTimestamp(),
  });
}
