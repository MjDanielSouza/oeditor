export type NivelConta = "visitante" | "cliente" | "admin";

export type ContaUsuario = {
  uid: string;
  email: string;
  nome: string;
  foto: string;
  nivel: NivelConta;
  clienteId: string | null;
  ate: string | null; // ISO date string (YYYY-MM-DD ou ISO completo)
  pedidoEm: string | null;
  empresaInformada: string;
  criadoEm: string;
  ultimoAcesso: string;
};

export type ConviteEmail = {
  email: string; // sempre minúsculo
  nivel: "cliente" | "admin";
  clienteId: string | null;
  ate: string | null;
  criadoEm: string;
};

export type ItemCronograma = {
  id: string;
  titulo: string;
  prazo: string;
  concluido: boolean;
};

export type LinkUtil = {
  id: string;
  rotulo: string;
  url: string;
};

export type StatusContrato = "ativo" | "pausado" | "encerrado";

export type FichaCliente = {
  id: string;
  nome: string;
  responsavel: string;
  statusContrato: StatusContrato;
  ate: string | null;
  resumoContrato: string;
  avisoEditor: string;
  cronograma: ItemCronograma[];
  linksUteis: LinkUtil[];
  pastaEntradaUrl: string; // pasta do Drive compartilhada só com este cliente; vazio = ainda não há
  atualizadoEm: string;
};

export type FormatoEntrega =
  | "video_vertical"
  | "video_horizontal"
  | "carrossel";

export type SituacaoEntrega =
  | "RECEBIDO"
  | "EM_EDICAO"
  | "CONFERIR"
  | "AJUSTAR"
  | "PRONTO"
  | "PUBLICADO";

export type EtapaCliente =
  | "recebido"
  | "em_edicao"
  | "para_aprovar"
  | "pronto";

export const ASSUNTOS_AJUSTE = [
  "Cena / Corte",
  "Música / Áudio",
  "Narração",
  "Texto na tela",
  "Cor / Tratamento",
  "Legenda do post",
  "Geral",
] as const;

export type AssuntoAjuste = (typeof ASSUNTOS_AJUSTE)[number];

export type OndeAjuste = "VIDEO" | "IMAGEM" | "LEGENDA" | "GERAL";

export type SituacaoRevisao =
  | "ABERTO"
  | "FEITO"
  | "DUVIDA"
  | "ENCERRADO"
  | "APROVADO";

export type SlideCarrossel = {
  ordem: number;
  url: string;
  legenda?: string;
};

export type EntregaCliente = {
  id: string;
  clienteId: string;
  numero: string; // ex.: "001"
  titulo: string;
  formato: FormatoEntrega;
  situacao: SituacaoEntrega;
  previaUrl: string;
  drivePreviaId: string;
  altaUrl: string;
  capaUrl: string;
  slides: SlideCarrossel[];
  legendaPost: string;
  versaoMidia: string;
  versaoLegenda: string;
  midiaAprovada: boolean;
  midiaAprovadaVersao: string | null;
  legendaAprovada: boolean;
  legendaAprovadaVersao: string | null;
  pendencias: number;
  atualizadoEm: string;
};

export type RevisaoEntrega = {
  id: string;
  tipo: "AJUSTE" | "APROVACAO";
  onde: OndeAjuste;
  tempoOuSlide: string;
  ponto: { x: number; y: number } | null;
  assunto: AssuntoAjuste;
  pedido: string;
  versaoVista: string;
  autorNome: string; // nunca guarda o e-mail do cliente no histórico
  situacao: SituacaoRevisao;
  resposta: string;
  criadoEm: string;
  respondidoEm: string | null;
};

export type SituacaoJob = "RASCUNHO" | "ENVIADO" | "ACEITO" | "RECUSADO";

/** Pedido de trabalho aberto pelo cliente. Só vira entrega quando o admin aceita. */
export type JobCliente = {
  id: string;
  clienteId: string;
  titulo: string;
  formato: FormatoEntrega;
  briefing: string;
  dataDesejada: string | null; // YYYY-MM-DD, desejada e não prometida
  referencias: string; // um link por linha
  situacao: SituacaoJob;
  motivoRecusa: string;
  entregaId: string | null;
  criadoEm: string;
  enviadoEm: string | null;
  respondidoEm: string | null;
};

/** Os mesmos limites valem em `backend/firestore.rules` (jobValido). */
export const LIMITES_JOB = {
  titulo: 120,
  briefing: 4000,
  referencias: 2000,
  motivoRecusa: 500,
} as const;

export type RascunhoAjuste = {
  idLocal: string;
  onde: OndeAjuste;
  tempoOuSlide: string;
  ponto: { x: number; y: number } | null;
  assunto: AssuntoAjuste;
  pedido: string;
  versaoVista: string;
  criadoEm: string;
};

export function calcularVersaoLegenda(texto: string): string {
  const limpo = (texto || "").trim();
  if (!limpo) return "sem-legenda";
  let hash = 5381;
  for (let i = 0; i < limpo.length; i += 1) {
    hash = (hash * 33) ^ limpo.charCodeAt(i);
  }
  return `leg-${(hash >>> 0).toString(16).slice(0, 8)}`;
}

export function sanitizarTextoCliente(texto: string): string {
  return (texto || "").trim().slice(0, 2000);
}

/** Carimbo de versão em hora local, ex.: "2026-12-20 21:40 · v1". */
export function gerarCarimboVersao(sufixo: string): string {
  const agora = new Date();
  const dd = (n: number) => String(n).padStart(2, "0");
  const data = `${agora.getFullYear()}-${dd(agora.getMonth() + 1)}-${dd(agora.getDate())}`;
  return `${data} ${dd(agora.getHours())}:${dd(agora.getMinutes())} · ${sufixo}`;
}

export function criarEntregaVazia(
  clienteId: string,
  numero: string,
): EntregaCliente {
  return {
    id: "",
    clienteId,
    numero,
    titulo: "",
    formato: "video_vertical",
    situacao: "CONFERIR",
    previaUrl: "",
    drivePreviaId: "",
    altaUrl: "",
    capaUrl: "",
    slides: [],
    legendaPost: "",
    versaoMidia: gerarCarimboVersao("v1"),
    versaoLegenda: calcularVersaoLegenda(""),
    midiaAprovada: false,
    midiaAprovadaVersao: null,
    legendaAprovada: false,
    legendaAprovadaVersao: null,
    pendencias: 0,
    atualizadoEm: new Date().toISOString(),
  };
}

/** Maior número já usado + 1: contar as entregas repetiria número se alguma pulou a sequência. */
export function proximoNumeroEntrega(entregas: { numero: string }[]): string {
  const maior = Math.max(
    0,
    ...entregas.map((e) => Number.parseInt(e.numero, 10) || 0),
  );
  return String(maior + 1).padStart(3, "0");
}

export function rotuloSituacaoJob(situacao: SituacaoJob): string {
  switch (situacao) {
    case "RASCUNHO":
      return "Rascunho";
    case "ENVIADO":
      return "Aguardando resposta";
    case "ACEITO":
      return "Aceito";
    case "RECUSADO":
      return "Não aceito";
  }
}

export function contaEmDia(ate: string | null): boolean {
  if (!ate) return true;
  const fim = ate.length === 10 ? new Date(`${ate}T23:59:59`) : new Date(ate);
  if (Number.isNaN(fim.getTime())) return true;
  return fim.getTime() > Date.now();
}

export function mapearEtapaCliente(situacao: SituacaoEntrega): {
  chave: EtapaCliente;
  rotulo: string;
  detalhe: string;
} {
  switch (situacao) {
    case "RECEBIDO":
      return {
        chave: "recebido",
        rotulo: "Recebido",
        detalhe: "Material recebido e na fila",
      };
    case "EM_EDICAO":
      return {
        chave: "em_edicao",
        rotulo: "Em edição",
        detalhe: "Corte em andamento",
      };
    case "AJUSTAR":
      return {
        chave: "em_edicao",
        rotulo: "Em ajuste",
        detalhe: "Ajustes solicitados em andamento",
      };
    case "CONFERIR":
      return {
        chave: "para_aprovar",
        rotulo: "Para aprovar",
        detalhe: "Prévia pronta para sua revisão",
      };
    case "PRONTO":
      return {
        chave: "pronto",
        rotulo: "Pronto",
        detalhe: "Aprovado e liberado para baixar",
      };
    case "PUBLICADO":
      return {
        chave: "pronto",
        rotulo: "Publicado",
        detalhe: "Entrega concluída e publicada",
      };
  }
}

export function rotuloFormato(formato: FormatoEntrega): string {
  switch (formato) {
    case "video_vertical":
      return "Vídeo vertical (9:16)";
    case "video_horizontal":
      return "Vídeo horizontal (16:9)";
    case "carrossel":
      return "Carrossel de imagens";
  }
}

export function formatarDataCurta(iso: string | null): string {
  if (!iso) return "Sem prazo fixo";
  const data = iso.length === 10 ? new Date(`${iso}T12:00:00`) : new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(data);
}

export function formatarDataHora(iso: string | null): string {
  if (!iso) return "—";
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(data);
}
