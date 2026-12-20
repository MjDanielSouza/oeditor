"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { site, videoUrl, type Project } from "@/lib/site";

export function PortfolioGrid() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [aberto, setAberto] = useState<Project | null>(null);

  function abrir(projeto: Project) {
    setAberto(projeto);
    dialogRef.current?.showModal();
  }

  return (
    <>
      <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {site.projects.map((projeto) => (
          <li key={projeto.slug}>
            <button
              type="button"
              onClick={() => abrir(projeto)}
              aria-label={`Assistir ${projeto.title}`}
              className="group block w-full text-left"
            >
              <span className="relative block overflow-hidden rounded-2xl bg-foreground/5">
                <Image
                  src={videoUrl(`/videos/portfolio/${projeto.slug}.webp`)}
                  alt=""
                  width={960}
                  height={540}
                  className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-full bg-background text-foreground"
                >
                  <svg viewBox="0 0 12 12" className="ml-0.5 h-3.5 w-3.5 fill-current">
                    <path d="M2 1l9 5-9 5z" />
                  </svg>
                </span>
              </span>
              <span className="mt-4 block text-lg font-medium tracking-tight">
                {projeto.title}
              </span>
              <span className="mt-0.5 block text-sm text-muted">
                {projeto.tag}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => setAberto(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        aria-label={aberto?.title}
        className="m-auto w-[min(72rem,calc(100vw-2rem))] max-w-none bg-transparent p-0 text-white backdrop:bg-black/85"
      >
        {aberto && (
          <div>
            <div className="flex items-center justify-between gap-4 pb-3">
              <p className="text-base font-medium">
                {aberto.title}
                <span className="ml-3 text-sm text-white/65">{aberto.tag}</span>
              </p>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="inline-flex h-10 shrink-0 items-center rounded-full border border-white/30 px-5 text-xs font-medium transition-colors hover:border-white"
              >
                Fechar
              </button>
            </div>
            <video
              key={aberto.slug}
              src={videoUrl(`/videos/portfolio/${aberto.slug}.mp4`)}
              controls
              autoPlay
              playsInline
              className="aspect-video w-full rounded-xl bg-black"
            />
          </div>
        )}
      </dialog>
    </>
  );
}
