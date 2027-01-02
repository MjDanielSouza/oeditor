import { type Campo, emEdicao } from "./conteudo";

/** Mostra o valor ou, se estiver em aberto, a marca "a preencher". */
export function Valor({ v, rotulo = "a preencher" }: { v: Campo; rotulo?: string }) {
  if (v) return <>{v}</>;
  if (!emEdicao) return null;
  return (
    <span className="inline-block rounded-lg border border-dashed border-current px-2 py-0.5 text-sm font-normal opacity-65">
      {rotulo}
    </span>
  );
}
