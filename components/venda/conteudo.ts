// O QUE O DANIEL PREENCHE NA AMOSTRA. Nome, itens e preço dos planos ficam em planos-por-perfil.tsx.
// null = em aberto: a tela mostra "a preencher". Nunca estimar prazo ou resultado.
// PREÇOS aprovados pelo Daniel em 01/01/2027. Limites de cada entrega (duração, itens) ainda a confirmar.

export type Campo = string | null;

/** Campo vazio e perfil em proposta só aparecem no `npm run dev`. No site publicado, somem sozinhos. */
export const emEdicao = process.env.NODE_ENV === "development";

/** Os quatro tipos de edição. Todo vídeo de plano ou avulso diz qual é o seu. */
export type Tipo = "legenda" | "narracao" | "arte" | "animacao";

export const tipos: Record<Tipo, { nome: string; resumo: string; etiquetas: string[]; tem: string; naoTem: string; preco: string; som?: boolean }> = {
  // A ordem aqui é a da tela: legenda e arte ficam vizinhas porque usam a mesma gravação na demonstração.
  // `etiquetas` é o que se vê no vídeo; `tem` é o resto do que entra.
  legenda: {
    nome: "Edição com legenda",
    resumo: "A sua gravação, limpa e direta. É a pessoa falando, sem erro e sem pausa.",
    etiquetas: ["Corte e cor", "Legenda", "Seu logo"],
    tem: "som tratado e trilha.",
    naoTem: "animação, imagens de apoio e locução.",
    preco: "Avulso: R$ 120 o corte de até 60 segundos",
  },
  arte: {
    nome: "Edição com arte",
    resumo: "A mesma gravação com reforço visual. O que a pessoa fala também aparece na tela.",
    etiquetas: ["Título animado", "Número e tarja", "Fechamento"],
    tem: "corte, som, cor, trilha e imagens de apoio. Legenda nos vídeos curtos.",
    naoTem: "locução, nem legenda em vídeo longo. Em podcast, não entram imagens de apoio.",
    preco: "Avulso: R$ 250 o resumo de evento de até 2 minutos",
  },
  narracao: {
    nome: "Edição com narração",
    resumo: "Você manda as imagens do lugar, produto ou evento e grava a narração no celular. Nós juntamos tudo em uma história.",
    etiquetas: ["Suas imagens", "Sua voz", "Legenda"],
    tem: "escolha e ordem das imagens, tratamento da voz, cor, título na abertura e trilha.",
    naoTem: "roteiro, artes animadas e locução. Se não quiser gravar a voz, a locução com voz de IA é um adicional.",
    preco: "Avulso: R$ 160 o vídeo de até 90 segundos",
    som: true,
  },
  animacao: {
    nome: "Animação com locução",
    resumo: "O vídeo é montado em motion design, com uma voz contando a mensagem. Você não precisa gravar.",
    etiquetas: ["Sem gravação", "Arte em movimento", "Locução"],
    tem: "textos, fotos e logo animados, locução com voz de IA, trilha e efeitos de som.",
    naoTem: "personagem animado, 3D e locutor contratado, que são orçados à parte.",
    preco: "Avulso: R$ 190 a chamada e R$ 490 o comercial, até 30 segundos",
    som: true,
  },
};

export type Servico = {
  nome: string;
  texto: string;
  /** O arquivo que o cliente recebe, com quantidade e limite. */
  entrega: string;
  publico: string;
  tipo?: Tipo;
  /** Capa de um trabalho real desse tipo. Sem exemplo, null. */
  capa: Campo;
  preco: Campo;
  prazo: Campo;
};

export const servicos: { grupo: string; itens: Servico[] }[] = [
  {
    grupo: "Para publicar toda semana",
    itens: [
      { nome: "Cortes verticais", tipo: "legenda", texto: "Os melhores trechos de uma pregação, aula ou entrevista para Reels, Shorts e TikTok.", entrega: "1 vídeo vertical de até 60 segundos, com legenda e capa.", publico: "Todos os perfis", capa: null, preco: "R$ 120", prazo: "3 dias úteis" },
      { nome: "Vídeo com narração", tipo: "narracao", texto: "Um passeio, um produto ou um lugar contado com a sua voz, sobre as imagens que você gravou.", entrega: "1 vídeo vertical de até 90 segundos, com voz tratada, legenda e título na abertura.", publico: "Criadores e empresas", capa: null, preco: "R$ 160", prazo: null },
      { nome: "Resumo de evento", tipo: "arte", texto: "Retiro, conferência ou inauguração em um vídeo curto que dá para assistir até o fim.", entrega: "1 vídeo de até 2 minutos, com trilha e textos na tela.", publico: "Igrejas e empresas", capa: null, preco: "R$ 250", prazo: null },
      { nome: "Vídeo longo para YouTube", tipo: "arte", texto: "Corte da fala, imagens de apoio, títulos na tela, trilha e tratamento de som.", entrega: "1 vídeo horizontal de até 10 minutos, com títulos, trilha e imagens de apoio.", publico: "Criadores", capa: null, preco: "R$ 390", prazo: "5 dias úteis" },
      { nome: "Podcast em vídeo", tipo: "arte", texto: "Troca de câmeras, limpeza de áudio e abertura, com o assunto fácil de acompanhar.", entrega: "1 episódio de até 1 hora, com abertura e som tratado. Os cortes são cobrados à parte.", publico: "Criadores e empresas", capa: null, preco: "R$ 390", prazo: "5 dias úteis" },
    ],
  },
  {
    grupo: "Para divulgar e vender",
    itens: [
      { nome: "Comercial e anúncio", tipo: "animacao", texto: "Produto, serviço ou oferta com locução, arte e versões para TV e redes.", entrega: "1 vídeo de 30 segundos com locução, nas versões horizontal, quadrada e vertical.", publico: "Empresas", capa: "/videos/portfolio/eloforma-3d.webp", preco: "R$ 490", prazo: "3 dias úteis" },
      { nome: "Chamada de evento ou programa", tipo: "animacao", texto: "Data, atração e convite em poucos segundos.", entrega: "1 vídeo de até 30 segundos, com data, local e convite na tela.", publico: "Igrejas e empresas", capa: "/videos/portfolio/nataliza.webp", preco: "R$ 190", prazo: null },
      { nome: "Campanha", texto: "Uma ideia em várias peças, com a mesma identidade do começo ao fim.", entrega: "Um conjunto de peças, listadas uma a uma no orçamento.", publico: "Igrejas e empresas", capa: "/videos/portfolio/campanha-do-agasalho.webp", preco: "Sob orçamento", prazo: null },
      { nome: "Depoimento de cliente", tipo: "arte", texto: "A entrevista vira uma história curta, sem pausas nem recomeços.", entrega: "1 vídeo de até 2 minutos, com legenda, nome e cargo na tela.", publico: "Empresas e igrejas", capa: null, preco: "R$ 290", prazo: null },
    ],
  },
  {
    grupo: "Para ter identidade própria",
    itens: [
      { nome: "Vinheta e abertura", texto: "Animação criada para o seu programa, série ou canal.", entrega: "1 abertura animada de até 10 segundos, com som.", publico: "Todos os perfis", capa: "/videos/portfolio/bg-esportes.webp", preco: "R$ 390", prazo: null },
      { nome: "Pacote gráfico", texto: "Tarjas, títulos, transições e fundos que mantêm todos os vídeos com a mesma cara.", entrega: "Vinheta, tarja de nome, título, transição e fundo, usados em todos os seus vídeos.", publico: "Todos os perfis", capa: null, preco: "R$ 490, ou R$ 250 para quem assina um plano", prazo: null },
      { nome: "Vídeo institucional", tipo: "animacao", texto: "A história da igreja ou da empresa, do roteiro de edição à locução.", entrega: "1 vídeo de até 3 minutos, com texto da locução, trilha e arte.", publico: "Igrejas e empresas", capa: null, preco: "R$ 890", prazo: null },
      { nome: "Videoaula e treinamento", tipo: "arte", texto: "Aula limpa, com destaques na tela e padrão visual entre os módulos.", entrega: "1 aula de até 15 minutos, com os pontos principais destacados na tela.", publico: "Empresas e professores", capa: null, preco: "R$ 390", prazo: null },
    ],
  },
  {
    grupo: "Para tirar mais trabalho da sua mão",
    itens: [
      { nome: "Artes para redes", texto: "Post e story a partir do mesmo tema do vídeo.", entrega: "1 arte de post ou story. Carrossel sob consulta.", publico: "Igrejas e empresas", capa: null, preco: "R$ 40", prazo: null },
      { nome: "Publicação no canal", texto: "Título, descrição, capítulos e agendamento no YouTube.", entrega: "1 vídeo publicado ou agendado, com título, descrição e capítulos.", publico: "Criadores e empresas", capa: null, preco: "R$ 40 por vídeo", prazo: null },
      { nome: "Edição para agências", texto: "Editamos para os seus clientes, com a sua marca na entrega.", entrega: "Vídeos sem a nossa marca, no padrão que a sua agência usa.", publico: "Agências e produtoras", capa: null, preco: "A partir de R$ 900 por mês", prazo: null },
    ],
  },
];

export const adicionais: { nome: string; valor: Campo }[] = [
  { nome: "Pacote de 5 cortes, sem mensalidade", valor: "R$ 450" },
  { nome: "Corte extra no mês", valor: "R$ 80" },
  { nome: "Versão em outro formato", valor: "R$ 40" },
  { nome: "Capa ou miniatura", valor: "R$ 40" },
  { nome: "Rodada extra de ajustes", valor: "R$ 60" },
  { nome: "Locução com voz de IA, até 1 minuto", valor: "R$ 30" },
  { nome: "Trocar legenda por narração em um vídeo curto do plano", valor: "R$ 40" },
  // Proposta: falta o ok do Daniel, por isso só aparece no computador dele.
  { nome: "Trocar legenda por arte em um vídeo curto do plano", valor: emEdicao ? "R$ 60 (proposta)" : null },
  { nome: "Legenda em outro idioma", valor: null },
  { nome: "Entrega urgente", valor: null },
];

/** Condição para quem ainda não é cliente: teste grátis, primeiro vídeo com desconto ou garantia. */
export const teste: Campo = "Comece pelo pacote de 5 cortes: R$ 450, sem mensalidade. Você vê o trabalho pronto antes de escolher um plano.";

/** Uma coluna por plano, na ordem: básico, intermediário, premium. */
export type Linha = { item: string; valores: [Campo, Campo, Campo] };
const aberto: Linha["valores"] = [null, null, null];

export const comparativo: Record<string, Linha[]> = {
  igrejas: [
    { item: "Informativos por mês", valores: ["4 a 5", "4 a 5", "4 a 5"] },
    { item: "Cortes da mensagem", valores: ["Não incluso", "4", "4"] },
    { item: "Resumo de evento", valores: ["Não incluso", "1", "1"] },
    { item: "Edição especial", valores: ["Não incluso", "Não incluso", "1, de até 5 minutos"] },
    { item: "Chamada de evento", valores: ["Não incluso", "Não incluso", "1, com locução"] },
    { item: "Duração do informativo", valores: aberto },
    { item: "Material bruto por vídeo", valores: aberto },
    { item: "Primeira versão em", valores: ["Calendário semanal", "Calendário semanal; cortes em 3 dias úteis", "Calendário semanal; cortes em 3 dias úteis"] },
    { item: "Ajustes por vídeo", valores: ["2 rodadas", "2 rodadas", "2 rodadas"] },
    { item: "Pacote gráfico", valores: ["R$ 250, só no 1º mês", "R$ 250, só no 1º mês", "Incluso"] },
    { item: "Vídeo não usado no mês", valores: ["Não acumula", "Não acumula", "Não acumula"] },
    { item: "Permanência mínima", valores: ["Não tem", "Não tem", "Não tem"] },
  ],
  criadores: [
    { item: "Cortes de até 60 segundos", valores: ["8 por mês", "8 por mês", "12 por mês"] },
    { item: "Vídeos longos", valores: ["Não incluso", "4, de até 10 minutos", "4, de até 20 minutos"] },
    { item: "Vídeo de publicidade", valores: ["Não incluso", "Não incluso", "1, de até 60 segundos"] },
    { item: "Miniatura dos vídeos longos", valores: ["Não incluso", "Incluso", "Incluso"] },
    { item: "Material bruto por vídeo", valores: aberto },
    { item: "Pacote gráfico", valores: ["R$ 250, opcional", "R$ 250, opcional", "Incluso"] },
    { item: "Primeira versão em", valores: ["3 dias úteis", "Cortes em 3 dias úteis, longos em 5", "Cortes e publicidade em 3 dias úteis, longos em 5"] },
    { item: "Ajustes por vídeo", valores: ["2 rodadas", "2 rodadas", "2 rodadas"] },
    { item: "Vídeo não usado no mês", valores: ["Não acumula", "Não acumula", "Não acumula"] },
    { item: "Permanência mínima", valores: ["Não tem", "Não tem", "Não tem"] },
  ],
  empresas: [
    { item: "Vídeos curtos de até 60 segundos", valores: ["8 por mês", "8 por mês", "12 por mês"] },
    { item: "Anúncio de 30 segundos com locução", valores: ["Não incluso", "1 por mês", "2 por mês"] },
    { item: "Institucional ou de produto", valores: ["Não incluso", "Não incluso", "1, de até 2 minutos"] },
    { item: "Formatos do anúncio", valores: ["Não se aplica", "Vertical, quadrado e horizontal", "Vertical, quadrado e horizontal"] },
    { item: "Material bruto por vídeo", valores: aberto },
    { item: "Pacote gráfico", valores: ["R$ 250, opcional", "R$ 250, opcional", "Incluso"] },
    { item: "Primeira versão em", valores: ["3 dias úteis", "3 dias úteis", "3 dias úteis; institucional a combinar"] },
    { item: "Ajustes por vídeo", valores: ["2 rodadas", "2 rodadas", "2 rodadas"] },
    { item: "Vídeo não usado no mês", valores: ["Não acumula", "Não acumula", "Não acumula"] },
    { item: "Permanência mínima", valores: ["Não tem", "Não tem", "Não tem"] },
  ],
  podcasts: [
    { item: "Episódios de até 1 hora", valores: ["2 por mês", "4 por mês", "4 por mês"] },
    { item: "Cortes de até 60 segundos", valores: ["Não incluso", "8 por mês", "16 por mês"] },
    { item: "Câmeras por episódio", valores: ["Até 3", "Até 3", "Até 3"] },
    { item: "Miniatura do episódio", valores: ["Não incluso", "Não incluso", "Incluso"] },
    { item: "Pacote gráfico", valores: ["R$ 250, opcional", "R$ 250, opcional", "Incluso"] },
    { item: "Primeira versão em", valores: ["5 dias úteis", "Episódio em 5 dias úteis, cortes em 3", "Episódio em 5 dias úteis, cortes em 3"] },
    { item: "Ajustes por vídeo", valores: ["2 rodadas", "2 rodadas", "2 rodadas"] },
    { item: "Permanência mínima", valores: ["Não tem", "Não tem", "Não tem"] },
  ],
  agencias: [
    { item: "Vídeos de até 60 segundos", valores: ["12 por mês", "24 por mês", "A partir de 40 por mês"] },
    { item: "Valor por vídeo", valores: ["R$ 75", "R$ 70", "Sob consulta"] },
    { item: "Primeira versão em", valores: ["3 dias úteis", "3 dias úteis", "3 dias úteis, em lotes semanais"] },
    { item: "Ajustes por vídeo", valores: ["2 rodadas", "2 rodadas", "2 rodadas"] },
    { item: "Permanência mínima", valores: ["Não tem", "Não tem", "Não tem"] },
  ],
};

/** Colunas: editar sozinho, contratar um editor, deixar com a gente. */
export const caminhos: { item: string; valores: [string, string, string] }[] = [
  { item: "Quanto custa", valores: ["As suas horas", "Salário, encargos e equipamento", "Valor fixo por mês: a partir de R$ 250 para igrejas (1º mês: R$ 500) e de R$ 640 para criadores e empresas"] },
  { item: "Para começar", valores: ["Aprender o programa", "Selecionar, contratar e treinar", "Uma conversa e o envio do material"] },
  { item: "Animação e locução", valores: ["Mais ferramentas para aprender", "Nem todo editor faz", "A mesma equipe faz, conforme o tipo de vídeo"] },
  { item: "Ajustes", valores: ["Você refaz", "Combinados entre vocês", "Marcados no ponto exato do vídeo, pelo portal"] },
  { item: "Quando é a melhor escolha", valores: ["Você gosta de editar e tem tempo", "Você precisa de alguém no local todo dia", "Você já grava e só falta ficar pronto"] },
];

// Clientes citados pelo nome, sem mostrar o trabalho. Número só o que está público no perfil: lido em 01/01/2027.
export const clientes: { nome: string; quem: string; trabalho: string; numero?: string; link: string }[] = [
  {
    nome: "Tour 360 graus",
    quem: "Turismo e passeios em Curitiba",
    trabalho: "Vídeos verticais com legenda e arte",
    link: "https://www.instagram.com/tour_360graus/",
  },
  {
    nome: "Paz Church Curitiba",
    quem: "Igreja",
    trabalho: "Documentários e filmes institucionais",
    link: "https://www.instagram.com/pazcuritiba/",
  },
  {
    nome: "Eloforma 3D",
    quem: "Quadros e brindes personalizados",
    trabalho: "Comercial em animação",
    link: "https://www.instagram.com/eloforma3d_/",
  },
];

// Só depoimento real, com autorização do cliente. `exemplo` mostra o formato e só aparece no `npm run dev`.
export const depoimentos: { texto?: string; exemplo: string; nome: string; cargo: string }[] = [
  {
    exemplo: "Eu passava o sábado editando. Agora mando o material na quinta e o vídeo chega pronto.",
    nome: "Nome do cliente",
    cargo: "Líder de comunicação, igreja",
  },
  {
    exemplo: "Peço o ajuste no ponto exato do vídeo e não preciso explicar duas vezes.",
    nome: "Nome do cliente",
    cargo: "Criador de conteúdo",
  },
];
