import { PortfolioGrid } from "@/components/portfolio-grid";
import { ShowReel } from "@/components/show-reel";

export function Gallery() {
  return (
    <section id="trabalhos" className="bg-background">
      <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 sm:py-28">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-muted">
              Show reel
            </p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">
              Movimento em destaque
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted sm:text-base">
            Vinhetas, chamadas, campanhas e filmes de marca, em poucos segundos
            cada.
          </p>
        </div>
      </div>

      <ShowReel />

      <div
        id="portfolio"
        className="mx-auto max-w-7xl scroll-mt-16 px-6 py-20 sm:px-10 sm:py-28"
      >
        <p className="text-xs uppercase tracking-[0.35em] text-muted">
          Portfólio
        </p>
        <h3 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          Assista às peças completas
        </h3>
        <PortfolioGrid />
      </div>
    </section>
  );
}
