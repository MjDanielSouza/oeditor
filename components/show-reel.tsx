"use client";

import { useEffect, useRef, useState } from "react";
import { videoUrl } from "@/lib/site";

export function ShowReel() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [comSom, setComSom] = useState(false);

  // O vídeo só baixa quando a página já carregou e ele está perto da tela.
  // Fora da tela, pausa. Assim não disputa a conexão com o resto do site.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let observador: IntersectionObserver | undefined;
    const observar = () => {
      observador = new IntersectionObserver(
        ([entrada]) => {
          if (entrada.isIntersecting) void video.play().catch(() => {});
          else video.pause();
        },
        { rootMargin: "200px" },
      );
      observador.observe(video);
    };
    if (document.readyState === "complete") observar();
    else window.addEventListener("load", observar, { once: true });
    return () => {
      window.removeEventListener("load", observar);
      observador?.disconnect();
    };
  }, []);

  // Ao rolar para longe do vídeo, o som desliga sozinho
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !comSom) return;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) return;
        video.muted = true;
        setComSom(false);
      },
      { threshold: 0.15 },
    );
    observador.observe(video);
    return () => observador.disconnect();
  }, [comSom]);

  function alternarSom() {
    const video = videoRef.current;
    if (!video) return;
    if (comSom) {
      video.muted = true;
      setComSom(false);
      return;
    }
    // Com som, começa do início para a trilha fazer sentido
    video.currentTime = 0;
    video.muted = false;
    void video.play();
    setComSom(true);
  }

  return (
    <div className="relative bg-black">
      {/* 16:9 no celular, para não cortar os letreiros; tela cheia no computador */}
      <video
        ref={videoRef}
        className="aspect-video w-full object-cover lg:aspect-auto lg:h-screen"
        preload="none"
        muted
        loop
        playsInline
        poster={videoUrl("/videos/reel.webp")}
        aria-label="Show reel com trechos de trabalhos de Daniel Souza"
      >
        <source
          src={videoUrl("/videos/reel-celular.mp4")}
          type="video/mp4"
          media="(max-width: 767px)"
        />
        <source src={videoUrl("/videos/reel.mp4")} type="video/mp4" />
      </video>

      <button
        type="button"
        onClick={alternarSom}
        className="absolute bottom-3 right-3 inline-flex h-10 items-center gap-2 rounded-full bg-background px-4 text-xs font-medium text-foreground transition-transform hover:scale-[1.02] sm:bottom-8 sm:right-10 sm:h-12 sm:px-6 sm:text-sm"
      >
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className="h-4 w-4 fill-none stroke-current"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2 6h2.5L8 3v10L4.5 10H2z" className="fill-current" />
          {comSom ? (
            <path d="M10.5 6a3 3 0 010 4M12.5 4a6 6 0 010 8" />
          ) : (
            <path d="M11 6.2l3.6 3.6M14.6 6.2L11 9.8" />
          )}
        </svg>
        {comSom ? "Desligar som" : "Ver com som"}
      </button>
    </div>
  );
}
