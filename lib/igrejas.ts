/** Textos e preços da página de captação /igrejas/. Mudou um plano, mude só aqui. */
export type Plano = {
  nome: string;
  preco: string;
  para: string;
  itens: string[];
  primeiroMes: string;
  detalhePrimeiroMes: string;
};

export const planos: Plano[] = [
  {
    nome: "Informativo",
    preco: "R$ 250",
    para: "Para manter a congregação bem informada toda semana, nos cultos e grupos.",
    itens: [
      "4 a 5 edições do Informativo Semanal por mês",
      "Média de 3 a 4 avisos por edição, com textos, fotos ou imagens de banco",
      "Locução com voz de IA inclusa nos vídeos. Locutor contratado é orçado à parte",
    ],
    primeiroMes: "1º mês: R$ 500",
    detalhePrimeiroMes:
      "Inclui a criação da vinheta de abertura e do pacote gráfico, mais a 1ª mensalidade. Do 2º mês em diante, R$ 250.",
  },
  {
    nome: "Conexão",
    preco: "R$ 500",
    para: "Para manter os avisos em dia e fortalecer a presença semanal nas redes sociais.",
    itens: [
      "Tudo do Plano Informativo",
      "4 cortes da mensagem por mês, em formato vertical para Reels e Shorts",
      "1 vídeo resumo de evento por mês, em formato dinâmico",
    ],
    primeiroMes: "1º mês: R$ 750",
    detalhePrimeiroMes:
      "A 1ª mensalidade mais a taxa única de R$ 250 do pacote gráfico, para quem está fechando pela primeira vez.",
  },
  {
    nome: "Master",
    preco: "R$ 1.000",
    para: "Para igrejas com calendário intenso, que buscam produções completas e campanhas de alto impacto.",
    itens: [
      "Tudo do Plano Conexão",
      "1 edição especial elaborada por mês, de até 5 minutos",
      "1 chamada de evento por mês para as redes sociais, com locução",
    ],
    primeiroMes: "1º mês: R$ 1.000",
    detalhePrimeiroMes: "A criação do pacote gráfico já está inclusa, como bônus.",
  },
];

export const informacoes = [
  {
    titulo: "O que está incluso",
    texto:
      "Edição, design e locução dos vídeos. Não inclui captação nem cobertura presencial. Quando houver apresentação em vídeo, ela fica por conta da igreja.",
  },
  {
    titulo: "Envio e acompanhamento",
    texto:
      "Cada igreja tem uma pasta exclusiva para enviar o material e um portal, com login, para assistir às prévias, baixar os arquivos, pedir ajustes no ponto exato do vídeo e aprovar a entrega. Os arquivos brutos e as entregas finais ficam disponíveis por 30 dias, e o backup definitivo é de responsabilidade do cliente.",
  },
  {
    titulo: "Prazos e ajustes",
    texto:
      "As entregas seguem o calendário semanal de envio, com até 2 rodadas de ajustes por vídeo. Vídeos não usados no mês não acumulam para o mês seguinte.",
  },
];

export function linkWhatsapp(mensagem: string): string {
  return `https://wa.me/5541988684606?text=${encodeURIComponent(mensagem)}`;
}
