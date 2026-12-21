"use client";

import { useState } from "react";
import { site } from "@/lib/site";
import { GoogleLogo } from "@/components/portal/google-logo";
import type { ModoDemo } from "@/lib/portal-service";
import {
  contaEmDia,
  formatarDataCurta,
  formatarDataHora,
  type ContaUsuario,
} from "@/lib/portal-types";

type LoginGateProps = {
  conta: ContaUsuario | null;
  carregando: boolean;
  erroAutenticacao: string;
  navegadorEmbutido: boolean;
  firebasePronto: boolean;
  ehLocal: boolean;
  aoEntrarGoogle: () => Promise<void>;
  aoPedirAcesso: (empresa: string) => Promise<void>;
  aoAbrirDemo: (modo: NonNullable<ModoDemo>) => void;
};

export function LoginGate({
  conta,
  carregando,
  erroAutenticacao,
  navegadorEmbutido,
  firebasePronto,
  ehLocal,
  aoEntrarGoogle,
  aoPedirAcesso,
  aoAbrirDemo,
}: LoginGateProps) {
  const [empresa, setEmpresa] = useState(conta?.empresaInformada ?? "");
  const [enviandoPedido, setEnviandoPedido] = useState(false);
  const [mensagemPedido, setMensagemPedido] = useState("");

  const whatsappHref =
    site.socials.find((s) => s.label.toLowerCase().includes("whatsapp"))
      ?.href ?? `mailto:${site.email}`;

  if (carregando) {
    return (
      <section className="mx-auto flex max-w-7xl flex-1 items-center px-6 py-24 sm:px-10">
        <p className="text-sm uppercase tracking-[0.25em] text-muted">
          Verificando acesso…
        </p>
      </section>
    );
  }

  // Caso 1: Pessoa ainda não entrou com Google
  if (!conta) {
    return (
      <section className="mx-auto max-w-7xl px-6 py-16 sm:px-10 sm:py-24">
        <div className="grid items-start gap-12 md:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-muted">
              Área do cliente
            </p>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.02] tracking-tight sm:text-6xl">
              Acesso exclusivo por projeto
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-muted">
              Entre com sua conta Google para visualizar as informações do seu
              contrato, assistir às prévias em andamento, marcar ajustes no
              ponto exato e baixar os arquivos aprovados.
            </p>

            {navegadorEmbutido && (
              <div className="mt-6 max-w-lg border-l-2 border-foreground py-2 pl-4 text-sm leading-relaxed text-foreground">
                Você abriu este link dentro de um aplicativo de rede social. Se
                a janela de login do Google for bloqueada, toque no menu do
                canto superior e escolha{" "}
                <strong>Abrir no navegador (Safari ou Chrome)</strong>.
              </div>
            )}

            {erroAutenticacao && (
              <p
                role="alert"
                className="mt-6 max-w-lg border-l-2 border-red-700 py-1 pl-4 text-sm text-red-800"
              >
                {erroAutenticacao}
              </p>
            )}

            <div className="mt-10 flex flex-wrap items-center gap-4">
              {firebasePronto ? (
                <button
                  type="button"
                  onClick={aoEntrarGoogle}
                  className="inline-flex h-14 cursor-pointer items-center gap-3 rounded-full border border-foreground/25 bg-white px-7 text-base font-medium text-foreground shadow-sm transition hover:border-foreground/50 hover:shadow-md"
                >
                  <GoogleLogo />
                  Entrar com Google
                </button>
              ) : ehLocal ? (
                <div className="space-y-4">
                  <p className="max-w-lg text-sm leading-relaxed text-muted">
                    O bloco do Firebase ainda não foi preenchido neste ambiente
                    local. Use os modos de demonstração para testar todas as
                    telas agora:
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => aoAbrirDemo("cliente")}
                      className="inline-flex h-11 items-center rounded-full bg-foreground px-6 text-sm font-medium text-background"
                    >
                      Testar visão do Cliente
                    </button>
                    <button
                      type="button"
                      onClick={() => aoAbrirDemo("admin")}
                      className="inline-flex h-11 items-center rounded-full border border-foreground/20 px-6 text-sm font-medium"
                    >
                      Testar Painel Admin
                    </button>
                    <button
                      type="button"
                      onClick={() => aoAbrirDemo("visitante")}
                      className="inline-flex h-11 items-center rounded-full border border-foreground/20 px-6 text-sm font-medium text-muted"
                    >
                      Testar Visitante
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted">
                  O login está em manutenção temporária. Fale diretamente em{" "}
                  <a
                    href={`mailto:${site.email}`}
                    className="underline underline-offset-4"
                  >
                    {site.email}
                  </a>
                  .
                </p>
              )}
            </div>
          </div>

          <div className="divide-y divide-foreground/10 border-y border-foreground/10">
            <div className="py-6">
              <p className="font-mono text-xs text-muted">01 · SEM SENHA NOVA</p>
              <h2 className="mt-2 text-lg font-medium tracking-tight">
                Autenticação direto pelo Google
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Nenhuma senha passa por este site. Sua conta Google identifica
                você e carrega somente os arquivos do seu contrato.
              </p>
            </div>
            <div className="py-6">
              <p className="font-mono text-xs text-muted">
                02 · PRIMEIRO ACESSO
              </p>
              <h2 className="mt-2 text-lg font-medium tracking-tight">
                Liberação vinculada ao contrato
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Se o seu e-mail já foi pré-cadastrado, o painel abre na hora.
                Caso contrário, basta clicar em pedir liberação na tela seguinte.
              </p>
            </div>
            <div className="py-6">
              <p className="font-mono text-xs text-muted">
                03 · REVISÃO NO CELULAR
              </p>
              <h2 className="mt-2 text-lg font-medium tracking-tight">
                Rascunhos salvos no aparelho
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Anote ajustes enquanto assiste à prévia e envie tudo junto
                quando terminar, sem perder nada se fechar a aba.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Caso 2: Conta cliente, porém com prazo de contrato vencido
  const vencido = conta.nivel === "cliente" && !contaEmDia(conta.ate);
  if (vencido) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-20 sm:px-10">
        <p className="text-xs uppercase tracking-[0.35em] text-muted">
          Vigência encerrada
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
          Olá, {conta.nome || conta.email}
        </h1>
        <p className="mt-6 text-base leading-relaxed text-muted">
          O período de acesso vinculado a esta conta encerrou em{" "}
          <strong className="text-foreground">
            {formatarDataCurta(conta.ate)}
          </strong>
          . Para renovar o contrato ou solicitar reabertura para download de
          arquivos anteriores, fale diretamente comigo.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center rounded-full bg-foreground px-7 text-sm font-medium text-background"
          >
            Falar no WhatsApp
          </a>
          <a
            href={`mailto:${site.email}`}
            className="inline-flex h-12 items-center rounded-full border border-foreground/15 px-7 text-sm font-medium"
          >
            Enviar e-mail
          </a>
        </div>
      </section>
    );
  }

  // Caso 3: Visitante logado (ainda não vinculado a um contrato ativo)
  async function handleSubmitPedido(e: React.FormEvent) {
    e.preventDefault();
    setEnviandoPedido(true);
    setMensagemPedido("");
    try {
      await aoPedirAcesso(empresa);
      setMensagemPedido(
        "Solicitação registrada. Assim que seu e-mail for vinculado ao contrato, basta recarregar esta página.",
      );
    } catch (err) {
      setMensagemPedido(
        err instanceof Error
          ? err.message
          : "Não foi possível registrar o pedido agora.",
      );
    } finally {
      setEnviandoPedido(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-6 py-16 sm:px-10 sm:py-24">
      <p className="text-xs uppercase tracking-[0.35em] text-muted">
        Conta conectada · Aguardando liberação
      </p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
        Olá, {conta.nome || "bem-vindo(a)"}
      </h1>
      <p className="mt-4 text-base leading-relaxed text-muted">
        Você entrou com <strong className="text-foreground">{conta.email}</strong>
        , mas este e-mail ainda não está vinculado a uma página de cliente ativa.
      </p>

      {conta.pedidoEm ? (
        <div className="mt-8 border-y border-foreground/10 py-6">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            Pedido registrado em {formatarDataHora(conta.pedidoEm)}
          </p>
          <p className="mt-2 text-base text-foreground">
            {conta.empresaInformada
              ? `Projeto informado: ${conta.empresaInformada}. `
              : ""}
            Sua solicitação já aparece no painel de administração. Quando a
            liberação for confirmada, atualize esta página para entrar.
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmitPedido}
          className="mt-8 space-y-5 border-y border-foreground/10 py-8"
        >
          <div>
            <label
              htmlFor="empresa-pedido"
              className="block text-xs uppercase tracking-[0.22em] text-muted"
            >
              Nome da empresa ou projeto
            </label>
            <input
              id="empresa-pedido"
              type="text"
              required
              maxLength={120}
              value={empresa}
              onChange={(e) => setEmpresa(e.target.value)}
              placeholder="Ex.: Rota Horizonte"
              className="mt-2 h-12 w-full rounded-2xl border border-foreground/15 bg-transparent px-4 text-base text-foreground placeholder:text-muted/60 focus:border-foreground focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={enviandoPedido}
              className="inline-flex h-12 items-center rounded-full bg-foreground px-7 text-sm font-medium text-background disabled:opacity-50"
            >
              {enviandoPedido
                ? "Enviando solicitação…"
                : "Pedir acesso ao painel"}
            </button>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center rounded-full border border-foreground/15 px-7 text-sm font-medium transition-colors hover:border-foreground"
            >
              Avisar pelo WhatsApp
            </a>
          </div>
        </form>
      )}

      {mensagemPedido && (
        <p className="mt-4 text-sm text-foreground">{mensagemPedido}</p>
      )}
    </section>
  );
}
