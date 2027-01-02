"use client";

import { useEffect, useState } from "react";

const TOTAL = 12 * 60 + 48;
const relogio = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Barra de player do vídeo longo de exemplo: o tempo anda de segundo em segundo, como num vídeo tocando. */
export function BarraDoPlayer() {
  const [seg, setSeg] = useState(4 * 60 + 12);

  useEffect(() => {
    const id = setInterval(() => setSeg((s) => (s + 1) % TOTAL), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div aria-hidden="true" className="px-4 pb-3 pt-3">
      <div className="h-1 rounded-full bg-foreground/25">
        <div className="relative h-full rounded-full bg-agulha transition-[width] duration-1000 ease-linear" style={{ width: `${(seg / TOTAL) * 100}%` }}>
          <span className="absolute -right-1.5 -top-1 h-3 w-3 rounded-full bg-agulha" />
        </div>
      </div>
      <div className="mt-2 flex items-center gap-3 text-xs font-medium tabular-nums">
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current"><path d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>
        <span>{relogio(seg)} / {relogio(TOTAL)}</span>
        <svg viewBox="0 0 24 24" className="ml-auto h-4 w-4 fill-none stroke-current" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
      </div>
    </div>
  );
}
