"use client";

import { PageLink } from "@/components/page-link";
import { site } from "@/lib/site";
import type { ModoDemo } from "@/lib/portal-service";
import type { ContaUsuario } from "@/lib/portal-types";

type PortalHeaderProps = {
  conta: ContaUsuario | null;
  ehLocal: boolean;
  modoDemo: ModoDemo;
  visaoAdminAtiva?: boolean;
  aoAlternarVisaoAdmin?: () => void;
  aoTrocarDemo: (novo: NonNullable<ModoDemo>) => void;
  aoResetarDemo: () => void;
  aoSair: () => void;
};

const opcoesDemo: { chave: NonNullable<ModoDemo>; rotulo: string }[] = [
  { chave: "deslogado", rotulo: "Tela de login" },
  { chave: "visitante", rotulo: "Visitante" },
  { chave: "cliente", rotulo: "Cliente" },
  { chave: "admin", rotulo: "Admin" },
];

export function PortalHeader({
  conta,
  ehLocal,
  modoDemo,
  visaoAdminAtiva,
  aoAlternarVisaoAdmin,
  aoTrocarDemo,
  aoResetarDemo,
  aoSair,
}: PortalHeaderProps) {
  return (
    <header className="sticky top-0 [.teclado-aberto_&]:hidden z-40 border-b border-foreground/10 bg-background/90 backdrop-blur-md">
      {ehLocal && (
        <div className="border-b border-foreground/10 bg-foreground px-4 py-2 text-background">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono tracking-tight text-background/80">
              MODO LOCAL (localhost) · Simular visão:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {opcoesDemo.map((op) => {
                const ativo = modoDemo === op.chave;
                return (
                  <button
                    key={op.chave}
                    type="button"
                    onClick={() => aoTrocarDemo(op.chave)}
                    className={`rounded-full px-3 py-1 font-medium transition-colors ${
                      ativo
                        ? "bg-background text-foreground"
                        : "border border-background/25 text-background/85 hover:border-background"
                    }`}
                  >
                    {op.rotulo}
                  </button>
                );
              })}
              {modoDemo && (
                <button
                  type="button"
                  onClick={aoResetarDemo}
                  className="ml-1 underline decoration-background/40 underline-offset-4 hover:decoration-background"
                >
                  Restaurar dados
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-10">
        <div className="flex items-center gap-4">
          <PageLink
            href="/"
            className="text-sm font-semibold tracking-tight sm:text-base"
          >
            {site.name}
            <span className="text-muted">.</span>
          </PageLink>
          <span className="text-foreground/20" aria-hidden="true">
            /
          </span>
          <span className="text-xs uppercase tracking-[0.22em] text-muted">
            Clientes
          </span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          {conta?.nivel === "admin" && aoAlternarVisaoAdmin && (
            <button
              type="button"
              onClick={aoAlternarVisaoAdmin}
              className="inline-flex h-9 items-center rounded-full border border-foreground/20 px-4 text-xs font-medium transition-colors hover:border-foreground"
            >
              {visaoAdminAtiva ? "Ver como cliente" : "Painel admin"}
            </button>
          )}

          {conta ? (
            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-muted sm:inline">
                {conta.nome || conta.email}
              </span>
              <button
                type="button"
                onClick={aoSair}
                className="inline-flex h-9 items-center rounded-full border border-foreground/15 px-4 text-xs font-medium text-muted transition-colors hover:border-foreground hover:text-foreground"
              >
                Sair
              </button>
            </div>
          ) : (
            <PageLink
              href="/"
              className="text-xs uppercase tracking-[0.2em] text-muted transition-colors hover:text-foreground"
            >
              Voltar ao portfólio
            </PageLink>
          )}
        </div>
      </nav>
    </header>
  );
}
