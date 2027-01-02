"use client";

import { useEffect, useRef, useState } from "react";
import { videoUrl } from "@/lib/site";

const LIGOU_SOM = "oeditor:trecho-com-som";

/**
 * Trecho curto. Só baixa perto da tela e para fora dela; com movimento reduzido, fica a imagem.
 * Começa sempre mudo. Com `som`, ganha o botão "Ouvir": ligar um desliga os outros.
 */
export function Trecho({ nome, descricao, className = "", som = false }: { nome: string; descricao: string; className?: string; som?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ouvindo, setOuvindo] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const calar = () => { video.muted = true; setOuvindo(false); };
    const outroLigou = (e: Event) => { if ((e as CustomEvent).detail !== video) calar(); };
    addEventListener(LIGOU_SOM, outroLigou);
    const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observador = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!parado) void video.play().catch(() => {}); }
      else { video.pause(); calar(); }
    });
    observador.observe(video);
    return () => { observador.disconnect(); removeEventListener(LIGOU_SOM, outroLigou); };
  }, []);

  function alternarSom() {
    const video = ref.current;
    if (!video) return;
    if (ouvindo) {
      video.muted = true;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) video.pause();
      setOuvindo(false);
      return;
    }
    dispatchEvent(new CustomEvent(LIGOU_SOM, { detail: video }));
    video.currentTime = 0;
    video.muted = false;
    void video.play().catch(() => {});
    setOuvindo(true);
  }

  return (
    <div className={`relative overflow-hidden bg-foreground ${className}`}>
      <video
        ref={ref}
        src={videoUrl(`/videos/demonstracao/${nome}.mp4`)}
        poster={videoUrl(`/videos/demonstracao/${nome}.webp`)}
        muted
        loop
        playsInline
        preload="none"
        aria-label={descricao}
        className="h-full w-full object-cover"
      />
      {som && (
        <button
          type="button"
          onClick={alternarSom}
          aria-pressed={ouvindo}
          className="absolute right-3 top-3 flex min-h-11 items-center gap-2 rounded-full bg-background px-4 text-sm font-semibold text-foreground shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-none stroke-current" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 5 6 9H3v6h3l5 4V5Z" />
            {ouvindo ? <path d="m16 9 5 6m0-6-5 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />}
          </svg>
          {ouvindo ? "Sem som" : "Ouvir"}
        </button>
      )}
    </div>
  );
}
