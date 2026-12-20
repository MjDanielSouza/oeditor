import { PageLink } from "@/components/page-link";

const etapas = [
  {
    numero: "01",
    titulo: "Contrato, escopo e avisos",
    descricao:
      "Resumo do pacote ativo, prazos combinados, links de materiais brutos e recados diretos da edição.",
  },
  {
    numero: "02",
    titulo: "Prévia leve com marcação no ponto",
    descricao:
      "Assista no celular ou computador. Ao pausar o vídeo ou tocar no carrossel, o segundo e a posição ficam salvos no pedido.",
  },
  {
    numero: "03",
    titulo: "Revisão rastreada e aprovação segura",
    descricao:
      "Cada ajuste recebe retorno direto no painel, com trava de versão para garantir que você só aprove o corte mais recente.",
  },
  {
    numero: "04",
    titulo: "Download em alta e legenda pronta",
    descricao:
      "Com o corte aprovado, baixe o arquivo final masterizado e copie a legenda da publicação em um toque.",
  },
];

export function ClientsSection() {
  return (
    <section id="clientes" className="border-b border-foreground/10 bg-background">
      <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 sm:py-28">
        <div className="grid items-start gap-12 md:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-muted">
              Clientes
            </p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              Acompanhamento direto, da prévia ao arquivo final
            </h2>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-muted">
              Projetos em andamento contam com uma página exclusiva por cliente.
              Entre com sua conta Google autorizada para acompanhar entregas,
              registrar ajustes com precisão e baixar os materiais aprovados.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <PageLink
                href="/clientes/"
                className="inline-flex h-12 items-center rounded-full bg-foreground px-7 text-sm font-medium text-background transition-transform hover:scale-[1.02]"
              >
                Entrar na área do cliente
              </PageLink>
              <a
                href="#contato"
                className="inline-flex h-12 items-center rounded-full border border-foreground/15 px-7 text-sm font-medium transition-colors hover:border-foreground"
              >
                Iniciar novo projeto
              </a>
            </div>
          </div>

          <ol className="divide-y divide-foreground/10 border-y border-foreground/10">
            {etapas.map((etapa) => (
              <li
                key={etapa.numero}
                className="grid grid-cols-[2.5rem_1fr] gap-4 py-6 sm:py-7"
              >
                <span className="pt-0.5 font-mono text-sm text-muted">
                  {etapa.numero}
                </span>
                <div>
                  <h3 className="text-lg font-medium tracking-tight text-foreground">
                    {etapa.titulo}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {etapa.descricao}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
