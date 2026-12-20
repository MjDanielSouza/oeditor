import { PageLink } from "@/components/page-link";

export function ChurchSection() {
  return (
    <section id="igrejas" className="bg-foreground text-background">
      <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 sm:py-28">
        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-end lg:gap-20">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-background/65">
              Para igrejas
            </p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              Comunicação profissional para sua igreja, toda semana e sem dor de
              cabeça
            </h2>
          </div>
          <div>
            <p className="max-w-lg text-base leading-relaxed text-background/75">
              Edição de vídeo, design e locução profissional para avisos, cortes
              da mensagem e eventos. Você envia o material, nós entregamos
              pronto para o telão e as redes sociais.
            </p>
            <PageLink
              href="/igrejas/"
              className="mt-8 inline-flex h-12 items-center rounded-full bg-background px-7 text-sm font-medium text-foreground transition-transform hover:scale-[1.02]"
            >
              Ver planos mensais
            </PageLink>
          </div>
        </div>
      </div>
    </section>
  );
}
