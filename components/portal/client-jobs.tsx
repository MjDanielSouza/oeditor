"use client";

import { useRef, useState } from "react";
import { linkWhatsapp } from "@/lib/igrejas";
import {
  enviarJob,
  salvarRascunhoJob,
  type ConteudoJob,
  type ModoDemo,
} from "@/lib/portal-service";
import {
  formatarDataCurta,
  LIMITES_JOB,
  rotuloFormato,
  rotuloSituacaoJob,
  type EntregaCliente,
  type FichaCliente,
  type FormatoEntrega,
  type JobCliente,
} from "@/lib/portal-types";

const FORMATOS: FormatoEntrega[] = [
  "video_vertical",
  "video_horizontal",
  "carrossel",
];

const JOBS_VISIVEIS = 3;

const classeCampo =
  "mt-1 w-full rounded-xl border border-foreground/15 bg-background px-3.5 text-sm text-foreground";

type ClientJobsProps = {
  modoDemo: ModoDemo;
  ficha: FichaCliente;
  /** null = a leitura falhou */
  jobs: JobCliente[] | null;
  entregas: EntregaCliente[];
  emailConta: string;
  /** Falso na visita do admin: as regras só deixam o próprio cliente abrir jobs */
  podeAbrir: boolean;
  aoRecarregarDados: () => Promise<void>;
  aoAbrirEntrega: (entregaId: string) => void;
};

export function ClientJobs({
  modoDemo,
  ficha,
  jobs: jobsLidos,
  entregas,
  emailConta,
  podeAbrir,
  aoRecarregarDados,
  aoAbrirEntrega,
}: ClientJobsProps) {
  const [form, setForm] = useState<({ id: string } & ConteudoJob) | null>(null);
  // Como o formulário estava ao abrir ou no último salvamento: diz se há texto a perder
  const [formSalvo, setFormSalvo] = useState("");
  const [enviado, setEnviado] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState("");
  const [erro, setErro] = useState("");
  const [verTodos, setVerTodos] = useState(false);
  const secaoRef = useRef<HTMLElement>(null);

  // O formulário abre e fecha no topo da seção: sem isso, no celular, ele surge fora da tela
  function rolarAteSecao() {
    requestAnimationFrame(() => secaoRef.current?.scrollIntoView());
  }

  /** Sem job: em branco. Rascunho: continua ele. Outro: job novo com o mesmo texto. */
  function abrirForm(job?: JobCliente) {
    setAviso("");
    setErro("");
    setEnviado(null);
    const novo = {
      // O id nasce aqui: tentar salvar de novo depois de uma falha não duplica o job
      id:
        job?.situacao === "RASCUNHO"
          ? job.id
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      titulo: job?.titulo ?? "",
      formato: job?.formato ?? "video_vertical",
      briefing: job?.briefing ?? "",
      dataDesejada: job?.dataDesejada ?? null,
      referencias: job?.referencias ?? "",
    };
    setForm(novo);
    setFormSalvo(JSON.stringify(novo));
    rolarAteSecao();
  }

  function fecharForm() {
    if (
      JSON.stringify(form) !== formSalvo &&
      !window.confirm("Fechar sem salvar? O que você mudou será perdido.")
    ) {
      return;
    }
    setForm(null);
    setErro("");
    setAviso("");
  }

  async function gravar(acao: "salvar" | "enviar") {
    if (!form || ocupado) return;
    const { id: jobId, ...conteudo } = form;
    setOcupado(true);
    setErro("");
    setAviso("");
    try {
      const dados = { modoDemo, clienteId: ficha.id, jobId, conteudo };
      if (acao === "enviar") {
        await enviarJob(dados);
        setForm(null);
        setEnviado(conteudo.titulo.trim());
        setAviso(
          `Job "${conteudo.titulo.trim()}" enviado. Ele passa a valer quando o Daniel aceitar.`,
        );
        rolarAteSecao();
      } else {
        await salvarRascunhoJob(dados);
        setFormSalvo(JSON.stringify(form));
        setAviso("Rascunho salvo. O Daniel só recebe o job depois do envio.");
      }
      await aoRecarregarDados().catch(() =>
        setErro(
          "Seu job foi gravado, mas a lista não atualizou. Recarregue a página.",
        ),
      );
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : "Não foi possível gravar o job.",
      );
    } finally {
      setOcupado(false);
    }
  }

  if (!jobsLidos) {
    return (
      <section
        id="jobs"
        className="scroll-mt-32 border-b border-foreground/10 py-10"
      >
        <h2 className="text-2xl font-semibold tracking-tight">Meus jobs</h2>
        <p role="alert" className="mt-4 text-sm text-muted">
          Não foi possível carregar os jobs agora. Suas entregas continuam
          disponíveis abaixo. Atualize a página para tentar de novo.
        </p>
      </section>
    );
  }

  // Rascunho é só do cliente: fica fora da visita do admin
  const jobs = podeAbrir
    ? jobsLidos
    : jobsLidos.filter((j) => j.situacao !== "RASCUNHO");
  if (!podeAbrir && jobs.length === 0) return null;

  const visiveis = verTodos ? jobs : jobs.slice(0, JOBS_VISIVEIS);
  const pasta = (
    <PastaEntrada url={ficha.pastaEntradaUrl} emailConta={emailConta} />
  );

  return (
    <section
      id="jobs"
      ref={secaoRef}
      className="scroll-mt-32 border-b border-foreground/10 py-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">Meus jobs</h2>
        {podeAbrir && !form && (
          <button
            type="button"
            onClick={() => abrirForm()}
            className="inline-flex h-11 items-center rounded-full bg-foreground px-6 text-sm font-medium text-background"
          >
            Novo job
          </button>
        )}
      </div>

      {form && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void gravar("enviar");
          }}
          // Enviar não tem volta: Enter num campo de uma linha não pode disparar o envio
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
              e.preventDefault();
            }
          }}
          className="mt-6 max-w-3xl space-y-5 rounded-[2rem] border border-foreground/15 p-5 sm:p-8"
        >
          <p className="text-sm leading-relaxed text-muted">
            Conte o que você precisa. O job só vale depois que o Daniel aceitar.
          </p>

          <label className="block text-xs text-muted">
            Título
            <input
              type="text"
              required
              maxLength={LIMITES_JOB.titulo}
              value={form.titulo}
              onChange={(e) => setForm({ ...form, titulo: e.target.value })}
              placeholder="Ex.: Vídeo de lançamento da coleção"
              className={`${classeCampo} h-11`}
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-xs text-muted">
              Formato
              <select
                value={form.formato}
                onChange={(e) =>
                  setForm({
                    ...form,
                    formato: e.target.value as FormatoEntrega,
                  })
                }
                className={`${classeCampo} h-11`}
              >
                {FORMATOS.map((f) => (
                  <option key={f} value={f}>
                    {rotuloFormato(f)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block min-w-0 text-xs text-muted">
              Data desejada (opcional)
              <input
                type="date"
                value={form.dataDesejada ?? ""}
                onChange={(e) =>
                  setForm({ ...form, dataDesejada: e.target.value || null })
                }
                className={`${classeCampo} h-11 min-w-0`}
              />
              <span className="mt-1.5 block">
                É a data que você gostaria, não um prazo prometido.
              </span>
            </label>
          </div>

          <label className="block text-xs text-muted">
            O que você precisa
            <textarea
              rows={5}
              required
              maxLength={LIMITES_JOB.briefing}
              value={form.briefing}
              onChange={(e) => setForm({ ...form, briefing: e.target.value })}
              placeholder="Objetivo, duração, textos que precisam aparecer, onde vai ser publicado…"
              className={`${classeCampo} rounded-2xl py-3.5 leading-relaxed`}
            />
          </label>

          <label className="block text-xs text-muted">
            Links de referência (opcional, um por linha)
            <textarea
              rows={2}
              maxLength={LIMITES_JOB.referencias}
              value={form.referencias}
              onChange={(e) =>
                setForm({ ...form, referencias: e.target.value })
              }
              placeholder="https://…"
              className={`${classeCampo} rounded-2xl py-3.5`}
            />
          </label>

          <div className="border-t border-foreground/10 pt-5">
            <PastaEntrada
              url={ficha.pastaEntradaUrl}
              emailConta={emailConta}
              tituloJob={form.titulo.trim()}
              // O celular pode descarregar esta aba enquanto o Drive está aberto
              aoAbrir={() => {
                if (form.titulo.trim()) void gravar("salvar");
              }}
            />
          </div>

          <div className="border-t border-foreground/10 pt-5">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="submit"
                disabled={ocupado}
                className="inline-flex h-12 items-center rounded-full bg-foreground px-7 text-sm font-medium text-background disabled:opacity-40"
              >
                {ocupado ? "Gravando…" : "Enviar para o editor"}
              </button>
              <button
                type="button"
                disabled={ocupado}
                onClick={() => void gravar("salvar")}
                className="inline-flex h-12 items-center rounded-full border border-foreground/25 px-6 text-sm font-medium disabled:opacity-40"
              >
                Salvar rascunho
              </button>
              <button
                type="button"
                disabled={ocupado}
                onClick={fecharForm}
                className="inline-flex h-12 items-center px-3 text-sm text-muted underline underline-offset-4 disabled:opacity-40"
              >
                Fechar
              </button>
            </div>
            <p className="mt-3 text-xs text-muted">
              Depois de enviado, o job não pode mais ser alterado por aqui.
            </p>
          </div>
        </form>
      )}

      {(aviso || erro) && (
        <p
          role={erro ? "alert" : "status"}
          className={`mt-5 border-l-2 py-1 pl-4 text-sm ${
            erro ? "border-red-700 text-red-800" : "border-foreground"
          }`}
        >
          {erro || aviso}
        </p>
      )}
      {enviado !== null && (
        <a
          href={linkWhatsapp(
            `Oi, Daniel! Acabei de enviar um job no site: "${enviado}" (${ficha.nome}).`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex h-11 items-center gap-2 rounded-full border border-foreground/25 px-6 text-sm font-medium"
        >
          Avisar o Daniel no WhatsApp <span aria-hidden="true">↗</span>
        </a>
      )}

      {jobs.length === 0 ? (
        !form && (
          <p className="mt-4 text-sm text-muted">
            Precisa de um trabalho novo? Abra um job com o briefing e envie os
            arquivos.
          </p>
        )
      ) : (
        <ul className="mt-6 divide-y divide-foreground/10 border-y border-foreground/10">
          {visiveis.map((job) => {
            const entrega = entregas.find((e) => e.id === job.entregaId);
            return (
              <li key={job.id}>
                <details>
                  <summary className="cursor-pointer py-4">
                    <span className="ml-1 inline-flex w-[calc(100%-2rem)] flex-wrap items-center justify-between gap-2 align-middle">
                      <span className="min-w-0 break-words text-base font-medium tracking-tight">
                        {job.titulo}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          job.situacao === "ACEITO"
                            ? "border border-emerald-700/30 text-emerald-800"
                            : job.situacao === "ENVIADO"
                              ? "bg-foreground text-background"
                              : "border border-foreground/15 text-muted"
                        }`}
                      >
                        {rotuloSituacaoJob(job.situacao)}
                      </span>
                    </span>
                  </summary>
                  <div className="space-y-4 pb-6">
                    {job.situacao === "RECUSADO" && (
                      <p className="border-l-2 border-foreground py-1 pl-4 text-sm leading-relaxed">
                        {job.motivoRecusa}
                      </p>
                    )}
                    <DetalhesJob job={job} />
                    {job.situacao === "RASCUNHO" && podeAbrir && (
                      <button
                        type="button"
                        disabled={ocupado || form !== null}
                        onClick={() => abrirForm(job)}
                        className="inline-flex h-11 items-center rounded-full border border-foreground/25 px-6 text-sm font-medium disabled:opacity-40"
                      >
                        Continuar rascunho
                      </button>
                    )}
                    {job.situacao === "ENVIADO" && podeAbrir && pasta}
                    {job.situacao !== "RASCUNHO" && podeAbrir && (
                      <button
                        type="button"
                        disabled={ocupado || form !== null}
                        onClick={() => abrirForm(job)}
                        className="mr-2.5 inline-flex h-11 items-center rounded-full border border-foreground/25 px-6 text-sm font-medium disabled:opacity-40"
                      >
                        Usar como base para um novo job
                      </button>
                    )}
                    {entrega && (
                      <button
                        type="button"
                        onClick={() => aoAbrirEntrega(entrega.id)}
                        className="inline-flex h-11 items-center rounded-full border border-foreground/25 px-6 text-sm font-medium"
                      >
                        Ver a entrega #{entrega.numero}
                      </button>
                    )}
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}

      {jobs.length > JOBS_VISIVEIS && (
        <button
          type="button"
          onClick={() => setVerTodos((v) => !v)}
          className="mt-3 inline-flex h-10 items-center text-xs text-muted underline underline-offset-4"
        >
          {verTodos ? "Ver só os últimos" : `Ver todos os jobs (${jobs.length})`}
        </button>
      )}
    </section>
  );
}

/** Briefing, data e referências. Usado também na fila do admin. */
export function DetalhesJob({ job }: { job: JobCliente }) {
  const referencias = job.referencias
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  return (
    <div className="space-y-2 text-sm">
      <p className="text-xs text-muted">
        {rotuloFormato(job.formato)} · Data desejada:{" "}
        {job.dataDesejada ? formatarDataCurta(job.dataDesejada) : "sem data"}
      </p>
      {job.briefing && (
        <p className="max-w-3xl whitespace-pre-wrap break-words leading-relaxed">
          {job.briefing}
        </p>
      )}
      {referencias.length > 0 && (
        <ul className="space-y-1">
          {referencias.map((ref, i) => (
            <li key={i} className="break-all">
              {/* Texto livre do cliente: só vira link o que é http(s) */}
              {/^https?:\/\//i.test(ref) ? (
                <a
                  href={ref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground"
                >
                  {ref}
                </a>
              ) : (
                ref
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PastaEntrada({
  url,
  emailConta,
  tituloJob,
  aoAbrir,
}: {
  url: string;
  emailConta: string;
  tituloJob?: string;
  aoAbrir?: () => void;
}) {
  if (!url) {
    return (
      <p className="text-sm leading-relaxed text-muted">
        Sua pasta de envio de arquivos ainda não foi criada. Você já pode enviar
        o job assim mesmo: o Daniel combina com você como mandar o material.
      </p>
    );
  }
  return (
    <div>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={aoAbrir}
        className="inline-flex h-11 items-center gap-2 rounded-full border border-foreground/25 px-6 text-sm font-medium"
      >
        Enviar arquivos <span aria-hidden="true">↗</span>
      </a>
      <p className="mt-2.5 text-xs leading-relaxed text-muted">
        Abre a sua pasta no Google Drive. Use lá a mesma conta Google deste site
        (<span className="break-all">{emailConta}</span>) e coloque os arquivos
        numa pasta com o nome do job{tituloJob ? ` ("${tituloJob}")` : ""}.
      </p>
    </div>
  );
}
