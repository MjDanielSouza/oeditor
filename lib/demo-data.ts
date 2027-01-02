import {
  calcularVersaoLegenda,
  type ContaUsuario,
  type ConviteEmail,
  type EntregaCliente,
  type FichaCliente,
  type JobCliente,
  type RevisaoEntrega,
} from "@/lib/portal-types";

export type EstadoDemo = {
  usuarios: ContaUsuario[];
  convites: ConviteEmail[];
  clientes: FichaCliente[];
  entregas: EntregaCliente[];
  revisoesPorEntrega: Record<string, RevisaoEntrega[]>;
  jobs: JobCliente[];
  falhaAoLerJobs?: boolean; // só no Firestore: a lista de jobs pode estar incompleta
};

const STORAGE_KEY = "oeditor_demo_state_v5";

// Este arquivo vai no JavaScript publicado: usar só pessoas, empresas e e-mails inventados
// (domínio reservado `.example`), nunca dados de clientes reais.
function criarEstadoDemoInicial(): EstadoDemo {
  const legenda001 =
    "Um roteiro completo pelo museu da cidade para aproveitar cada andar sem pressa.\n\nSalve este vídeo para a sua próxima viagem e conte nos comentários qual obra você mais quer ver de perto.\n\n#roteiro #museu #cultura #viagem";
  const legenda002 =
    "Três paradas clássicas no centro histórico que valem o almoço de domingo.\n\nConfira os horários e dicas completas no perfil.\n\n#gastronomia #roteiro #centrohistorico";
  const legenda003 =
    "Cinco mirantes na serra para ver o pôr do sol de outro ângulo.\n\nArraste para o lado e escolha o próximo passeio do fim de semana.";
  const legendaClinica001 =
    "O que realmente muda na rotina quando priorizamos força e sono consistente ao longo das décadas.\n\nEpisódio 01 da série Longevidade.";

  return {
    usuarios: [
      {
        uid: "demo-admin",
        email: "admin@oeditor.example",
        nome: "Daniel Souza",
        foto: "",
        nivel: "admin",
        clienteId: null,
        ate: null,
        pedidoEm: null,
        empresaInformada: "",
        criadoEm: "2026-09-01T10:00:00.000Z",
        ultimoAcesso: "2026-12-19T18:00:00.000Z",
      },
      {
        uid: "demo-cliente",
        email: "contato@rotahorizonte.example",
        nome: "Lia · Rota Horizonte",
        foto: "",
        nivel: "cliente",
        clienteId: "rota-horizonte",
        ate: "2027-06-30",
        pedidoEm: null,
        empresaInformada: "Rota Horizonte",
        criadoEm: "2026-10-10T14:20:00.000Z",
        ultimoAcesso: "2026-12-19T17:30:00.000Z",
      },
      {
        uid: "demo-cliente-2",
        email: "equipe@clinicavertente.example",
        nome: "Equipe Vertente",
        foto: "",
        nivel: "cliente",
        clienteId: "clinica-vertente",
        ate: "2027-03-31",
        pedidoEm: null,
        empresaInformada: "Clínica Vertente",
        criadoEm: "2026-11-05T11:00:00.000Z",
        ultimoAcesso: "2026-12-18T16:10:00.000Z",
      },
      {
        uid: "demo-visitante",
        email: "visitante@estudiolumen.example",
        nome: "Visitante Exemplo",
        foto: "",
        nivel: "visitante",
        clienteId: null,
        ate: null,
        pedidoEm: "2026-12-19T15:40:00.000Z",
        empresaInformada: "Estúdio Lúmen",
        criadoEm: "2026-12-19T15:38:00.000Z",
        ultimoAcesso: "2026-12-19T15:40:00.000Z",
      },
    ],
    convites: [
      {
        email: "social@rotahorizonte.example",
        nivel: "cliente",
        clienteId: "rota-horizonte",
        ate: "2027-06-30",
        criadoEm: "2026-12-15T12:00:00.000Z",
      },
    ],
    clientes: [
      {
        id: "rota-horizonte",
        nome: "Rota Horizonte",
        responsavel: "Lia",
        statusContrato: "ativo",
        ate: "2027-06-30",
        resumoContrato:
          "Pacote mensal contínuo · 8 vídeos editados com motion + 2 carrosséis por mês, com até 2 rodadas de revisão por peça.",
        avisoEditor:
          "Corte 001 (Museu) já está com a trilha ajustada para aprovação final. As brutas do próximo lote podem subir na pasta até segunda-feira.",
        cronograma: [
          {
            id: "c1",
            titulo: "Recebimento das brutas da quinzena",
            prazo: "Concluído em 12/12",
            concluido: true,
          },
          {
            id: "c2",
            titulo: "Revisão e aprovação dos cortes 001 e 003",
            prazo: "Até 21/12",
            concluido: false,
          },
          {
            id: "c3",
            titulo: "Entrega final da Vinheta Especial (004)",
            prazo: "Até 23/12",
            concluido: false,
          },
        ],
        linksUteis: [
          {
            id: "l1",
            rotulo: "Pasta geral do projeto (Google Drive)",
            url: "https://drive.google.com/",
          },
          {
            id: "l2",
            rotulo: "Guia de identidade e tipografia",
            url: "https://drive.google.com/",
          },
        ],
        pastaEntradaUrl:
          "https://drive.google.com/drive/folders/PASTA-DE-EXEMPLO-DO-DEMO",
        atualizadoEm: "2026-12-19T17:45:00.000Z",
      },
      {
        id: "clinica-vertente",
        nome: "Clínica Vertente",
        responsavel: "Equipe Vertente",
        statusContrato: "ativo",
        ate: "2027-03-31",
        resumoContrato:
          "Série documental YouTube + cortes verticais · 4 episódios mensais com identidade gráfica e legendas.",
        avisoEditor:
          "Episódio 01 liberado para conferência de ritmo e lettering inicial.",
        cronograma: [
          {
            id: "cp1",
            titulo: "Aprovação do Episódio 01",
            prazo: "Até 22/12",
            concluido: false,
          },
        ],
        linksUteis: [
          {
            id: "lp1",
            rotulo: "Pasta de captação (Google Drive)",
            url: "https://drive.google.com/",
          },
        ],
        pastaEntradaUrl: "",
        atualizadoEm: "2026-12-18T19:00:00.000Z",
      },
    ],
    entregas: [
      {
        id: "rota-001",
        clienteId: "rota-horizonte",
        numero: "001",
        titulo: "Roteiro Cultural do Museu",
        formato: "video_vertical",
        situacao: "CONFERIR",
        previaUrl: "/videos/portfolio/setembro-amarelo.mp4",
        drivePreviaId: "",
        altaUrl: "/videos/portfolio/setembro-amarelo.mp4",
        capaUrl: "/photos/daniel-perfil.webp",
        slides: [],
        legendaPost: legenda001,
        versaoMidia: "2026-12-19 16:40 · v2",
        versaoLegenda: calcularVersaoLegenda(legenda001),
        midiaAprovada: false,
        midiaAprovadaVersao: null,
        legendaAprovada: false,
        legendaAprovadaVersao: null,
        pendencias: 0,
        atualizadoEm: "2026-12-19T16:40:00.000Z",
      },
      {
        id: "rota-002",
        clienteId: "rota-horizonte",
        numero: "002",
        titulo: "Guia Gastronômico do Centro",
        formato: "video_horizontal",
        situacao: "PRONTO",
        previaUrl: "/videos/portfolio/voce-e-o-chef.mp4",
        drivePreviaId: "",
        altaUrl: "/videos/portfolio/voce-e-o-chef.mp4",
        capaUrl: "",
        slides: [],
        legendaPost: legenda002,
        versaoMidia: "2026-12-17 11:20 · v1",
        versaoLegenda: calcularVersaoLegenda(legenda002),
        midiaAprovada: true,
        midiaAprovadaVersao: "2026-12-17 11:20 · v1",
        legendaAprovada: true,
        legendaAprovadaVersao: calcularVersaoLegenda(legenda002),
        pendencias: 0,
        atualizadoEm: "2026-12-17T14:00:00.000Z",
      },
      {
        id: "rota-003",
        clienteId: "rota-horizonte",
        numero: "003",
        titulo: "5 Mirantes na Serra",
        formato: "carrossel",
        situacao: "CONFERIR",
        previaUrl: "",
        drivePreviaId: "",
        altaUrl: "/photos/daniel-perfil.webp",
        capaUrl: "/photos/daniel-perfil.webp",
        slides: [
          {
            ordem: 1,
            url: "/photos/daniel-perfil.webp",
            legenda: "Capa · 5 mirantes para ver o pôr do sol",
          },
          {
            ordem: 2,
            url: "/photos/daniel-perfil.webp",
            legenda: "Slide 02 · Mirante da Torre — horário ideal",
          },
          {
            ordem: 3,
            url: "/photos/daniel-perfil.webp",
            legenda: "Slide 03 · Mirante do Lago — vista do espelho d'água",
          },
        ],
        legendaPost: legenda003,
        versaoMidia: "2026-12-18 19:10 · v1",
        versaoLegenda: calcularVersaoLegenda(legenda003),
        midiaAprovada: false,
        midiaAprovadaVersao: null,
        legendaAprovada: true,
        legendaAprovadaVersao: calcularVersaoLegenda(legenda003),
        pendencias: 0,
        atualizadoEm: "2026-12-18T19:10:00.000Z",
      },
      {
        id: "rota-004",
        clienteId: "rota-horizonte",
        numero: "004",
        titulo: "Vinheta Especial Fim de Ano",
        formato: "video_horizontal",
        situacao: "EM_EDICAO",
        previaUrl: "/videos/portfolio/inverno.mp4",
        drivePreviaId: "",
        altaUrl: "",
        capaUrl: "",
        slides: [],
        legendaPost: "",
        versaoMidia: "em-preparacao",
        versaoLegenda: "sem-legenda",
        midiaAprovada: false,
        midiaAprovadaVersao: null,
        legendaAprovada: false,
        legendaAprovadaVersao: null,
        pendencias: 0,
        atualizadoEm: "2026-12-19T09:00:00.000Z",
      },
      {
        id: "vertente-001",
        clienteId: "clinica-vertente",
        numero: "001",
        titulo: "Série Longevidade · Episódio 01",
        formato: "video_horizontal",
        situacao: "CONFERIR",
        previaUrl: "/videos/portfolio/inverno.mp4",
        drivePreviaId: "",
        altaUrl: "/videos/portfolio/inverno.mp4",
        capaUrl: "",
        slides: [],
        legendaPost: legendaClinica001,
        versaoMidia: "2026-12-18 18:30 · v1",
        versaoLegenda: calcularVersaoLegenda(legendaClinica001),
        midiaAprovada: false,
        midiaAprovadaVersao: null,
        legendaAprovada: false,
        legendaAprovadaVersao: null,
        pendencias: 1,
        atualizadoEm: "2026-12-18T18:30:00.000Z",
      },
    ],
    jobs: [
      {
        id: "job-rota-1",
        clienteId: "rota-horizonte",
        titulo: "Transmissão ao vivo do festival",
        formato: "video_horizontal",
        briefing: "Cobertura ao vivo dos dois dias do festival de inverno.",
        dataDesejada: "2026-12-14",
        referencias: "",
        situacao: "RECUSADO",
        motivoRecusa:
          "Transmissão ao vivo não faz parte do pacote. Posso editar um resumo com o material gravado.",
        entregaId: null,
        criadoEm: "2026-12-10T13:00:00.000Z",
        enviadoEm: "2026-12-10T13:20:00.000Z",
        respondidoEm: "2026-12-11T10:00:00.000Z",
      },
      {
        id: "job-vertente-1",
        clienteId: "clinica-vertente",
        titulo: "Corte vertical do Episódio 01",
        formato: "video_vertical",
        briefing:
          "Um corte de até 60 segundos com a parte sobre sono, para publicar junto com o episódio.",
        dataDesejada: "2027-01-08",
        referencias: "https://exemplo.example/referencia-de-ritmo",
        situacao: "ENVIADO",
        motivoRecusa: "",
        entregaId: null,
        criadoEm: "2026-12-19T12:00:00.000Z",
        enviadoEm: "2026-12-19T12:10:00.000Z",
        respondidoEm: null,
      },
    ],
    revisoesPorEntrega: {
      "rota-001": [
        {
          id: "rev-001-1",
          tipo: "AJUSTE",
          onde: "VIDEO",
          tempoOuSlide: "0:03.2",
          ponto: null,
          assunto: "Música / Áudio",
          pedido: "Subir um pouco a trilha logo depois da abertura.",
          versaoVista: "2026-12-18 14:00 · v1",
          autorNome: "Lia",
          situacao: "FEITO",
          resposta:
            "Ajustado na v2! Subi +3 dB na entrada do refrão mantendo a voz limpa.",
          criadoEm: "2026-12-18T17:15:00.000Z",
          respondidoEm: "2026-12-19T16:38:00.000Z",
        },
      ],
      "rota-002": [
        {
          id: "rev-002-1",
          tipo: "APROVACAO",
          onde: "GERAL",
          tempoOuSlide: "",
          ponto: null,
          assunto: "Geral",
          pedido: "Vídeo e legenda aprovados.",
          versaoVista: "2026-12-17 11:20 · v1",
          autorNome: "Lia",
          situacao: "APROVADO",
          resposta: "",
          criadoEm: "2026-12-17T14:00:00.000Z",
          respondidoEm: null,
        },
      ],
      "vertente-001": [
        {
          id: "rev-vertente-1",
          tipo: "AJUSTE",
          onde: "VIDEO",
          tempoOuSlide: "0:05.0",
          ponto: null,
          assunto: "Texto na tela",
          pedido: "Confirmar grafia do subtítulo técnico no GC inicial.",
          versaoVista: "2026-12-18 18:30 · v1",
          autorNome: "Equipe Vertente",
          situacao: "ABERTO",
          resposta: "",
          criadoEm: "2026-12-19T11:20:00.000Z",
          respondidoEm: null,
        },
      ],
    },
  };
}

export function lerEstadoDemo(): EstadoDemo {
  if (typeof window === "undefined") {
    return criarEstadoDemoInicial();
  }
  try {
    const salvo = window.sessionStorage.getItem(STORAGE_KEY);
    if (!salvo) {
      const inicial = criarEstadoDemoInicial();
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(inicial));
      return inicial;
    }
    return JSON.parse(salvo) as EstadoDemo;
  } catch {
    return criarEstadoDemoInicial();
  }
}

export function gravarEstadoDemo(estado: EstadoDemo): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
  } catch {
    // Ignora falha de quota em modo anônimo
  }
}

export function resetarEstadoDemo(): EstadoDemo {
  const inicial = criarEstadoDemoInicial();
  gravarEstadoDemo(inicial);
  return inicial;
}
