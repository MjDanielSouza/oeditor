import Image from "next/image";
import { basePath } from "@/lib/site";

const url = "https://motionflix.pro/";

export function MotionflixSection() {
  return (
    <section
      id="motionflix"
      className="border-b border-foreground/10 bg-background"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 sm:px-10 sm:py-28 md:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-muted">
            Projeto próprio
          </p>
          <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            Motionflix
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
            IA, motion e edição explicados na prática. Toda semana, a IA News
            analisa o que mudou nas ferramentas. Entre uma edição e outra,
            tutoriais, comandos prontos e um catálogo de referências.
          </p>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-10 inline-flex h-12 items-center rounded-full bg-foreground px-7 text-sm font-medium text-background transition-transform hover:scale-[1.02]"
          >
            Conhecer o Motionflix
          </a>
        </div>

        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          aria-hidden="true"
          className="block overflow-hidden rounded-[2rem]"
        >
          <Image
            src={`${basePath}/photos/motionflix.webp`}
            alt=""
            width={1000}
            height={562}
            className="aspect-video w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
          />
        </a>
      </div>
    </section>
  );
}
