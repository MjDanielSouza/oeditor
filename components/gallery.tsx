import { PortfolioGrid } from "@/components/portfolio-grid";
import { videoUrl } from "@/lib/site";

export function Gallery() {
  return (
    <section id="trabalhos" className="bg-background">
      <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 sm:py-28">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-muted">
              Demo reel
            </p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">
              Movimento em destaque
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted sm:text-base">
            Vinhetas, chamadas e campanhas feitas para a TV, em poucos segundos
            cada.
          </p>
        </div>
      </div>

      {/* 16:9 no celular, para não cortar os letreiros; tela cheia no computador */}
      <video
        className="aspect-video w-full bg-black object-cover lg:aspect-auto lg:h-screen"
        autoPlay
        muted
        loop
        playsInline
        poster={videoUrl("/videos/reel.webp")}
        aria-label="Demo reel com trechos de trabalhos de Daniel Souza"
      >
        <source
          src={videoUrl("/videos/reel-celular.mp4")}
          type="video/mp4"
          media="(max-width: 767px)"
        />
        <source src={videoUrl("/videos/reel.mp4")} type="video/mp4" />
      </video>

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
