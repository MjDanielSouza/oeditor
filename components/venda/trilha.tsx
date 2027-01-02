"use client";

import { useEffect, useRef } from "react";

/** Trilha de edição sob a palavra "editor": a agulha do logo anda conforme a página rola, e os clipes por onde ela já passou acendem. */
export function Trilha() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    // A agulha chega ao fim antes de o título sair da tela (meia tela de rolagem).
    const atualizar = () => svg.style.setProperty("--p", String(Math.min(1, scrollY / (innerHeight * 0.5))));
    atualizar();
    addEventListener("scroll", atualizar, { passive: true });
    addEventListener("resize", atualizar);
    return () => { removeEventListener("scroll", atualizar); removeEventListener("resize", atualizar); };
  }, []);

  const clipes = (
    <>
      <rect x="0" y="11" width="92" height="17" rx="4" />
      <rect x="98" y="11" width="58" height="17" rx="4" />
      <rect x="162" y="11" width="84" height="17" rx="4" />
      <rect x="252" y="11" width="48" height="17" rx="4" />
    </>
  );

  return (
    <svg ref={ref} viewBox="0 0 300 30" aria-hidden="true" className="absolute bottom-0 left-0 h-[max(0.32em,14px)] w-full overflow-visible">
      <g className="fill-foreground opacity-25">{clipes}</g>
      <g className="fill-foreground [clip-path:inset(0_calc((1_-_var(--p,0))*100%)_0_0)]">{clipes}</g>
      <path className="fill-agulha [transform:translateX(calc(var(--p,0)*300px))]" d="M-6 0h12v6l-4 5v19h-4V11l-4-5Z" />
    </svg>
  );
}
