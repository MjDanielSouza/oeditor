"use client";

import { useMemo, useState } from "react";
import { DetalhesJob } from "@/components/portal/client-jobs";
import type { EstadoDemo } from "@/lib/demo-data";
import {
  aceitarJobAdmin,
  atualizarPermissaoUsuarioAdmin,
  recusarJobAdmin,
  removerConviteAdmin,
  responderRevisaoAdmin,
  salvarConvitePorEmailAdmin,
  salvarEntregaAdmin,
  salvarFichaClienteAdmin,
  type ModoDemo,
} from "@/lib/portal-service";
import {
  criarEntregaVazia,
  formatarDataHora,
  gerarCarimboVersao,
  LIMITES_JOB,
  proximoNumeroEntrega,
  rotuloSituacaoJob,
  type ContaUsuario,
  type EntregaCliente,
  type FichaCliente,
  type FormatoEntrega,
  type ItemCronograma,
  type JobCliente,
  type LinkUtil,
  type NivelConta,
  type SituacaoEntrega,
} from "@/lib/portal-types";

/** Dia no fuso de quem usa. Cortar o ISO (UTC) mostrava o dia seguinte e, ao salvar, estendia o acesso. */
function dataLocal(iso: string): string {
  if (iso.length <= 10) return iso;
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

type AdminPanelProps = {
  modoDemo: ModoDemo;
  panorama: EstadoDemo;
  aoRecarregar: () => Promise<void>;
  aoInspecionarCliente: (clienteId: string) => void;
};

type AbaAdmin = "contas" | "clientes" | "jobs" | "entregas" | "revisoes";

export function AdminPanel({
  modoDemo,
  panorama,
  aoRecarregar,
  aoInspecionarCliente,
}: AdminPanelProps) {
  const [aba, setAba] = useState<AbaAdmin>("contas");
  const [feedback, setFeedback] = useState("");

  const pedidosPendentes = useMemo(
    () =>
      panorama.usuarios.filter(
        (u) => u.nivel === "visitante" && Boolean(u.pedidoEm),
      ).length,
    [panorama.usuarios],
  );

  const revisoesAbertas = useMemo(() => {
    let total = 0;
    for (const lista of Object.values(panorama.revisoesPorEntrega)) {
      total += lista.filter(
        (r) => r.situacao === "ABERTO" || r.situacao === "DUVIDA",
      ).length;
    }
    return total;
  }, [panorama.revisoesPorEntrega]);

  function avisar(msg: string) {
    setFeedback(msg);
    setTimeout(() => setFeedback(""), 3500);
  }

  const abas: { chave: AbaAdmin; rotulo: string; badge?: number }[] = [
    {
      chave: "contas",
      rotulo: "Contas e acessos",
      badge: pedidosPendentes || undefined,
    },
    {
      chave: "clientes",
      rotulo: "Clientes e contratos",
      badge: panorama.clientes.length,
    },
    {
      chave: "jobs",
      rotulo: "Jobs novos",
      badge:
        panorama.jobs.filter((j) => j.situacao === "ENVIADO").length ||
        undefined,
    },
    {
      chave: "entregas",
      rotulo: "Entregas e vídeos",
      badge: panorama.entregas.length,
    },
    {
      chave: "revisoes",
      rotulo: "Fila de revisões",
      badge: revisoesAbertas || undefined,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-10 sm:py-14">
      <div className="border-b border-foreground/10 pb-8">
        <p className="text-xs uppercase tracking-[0.3em] text-muted">
          Administração
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
          Controle de clientes e entregas
        </h1>

        <div className="mt-8 flex flex-wrap gap-2">
          {abas.map((item) => {
            const ativo = aba === item.chave;
            return (
              <button
                key={item.chave}
                type="button"
                onClick={() => setAba(item.chave)}
                className={`inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-medium transition-colors ${
                  ativo
                    ? "bg-foreground text-background"
                    : "border border-foreground/15 text-muted hover:border-foreground hover:text-foreground"
                }`}
              >
                <span>{item.rotulo}</span>
                {item.badge !== undefined && (
                  <span
                    className={`font-mono text-[11px] ${
                      ativo ? "text-background/75" : "text-foreground"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {feedback && (
          <p
            role="status"
            className="mt-5 border-l-2 border-foreground py-1 pl-4 text-sm text-foreground"
          >
            {feedback}
          </p>
        )}
      </div>

      <div className="pt-10">
        {aba === "contas" && (
          <AbaContasAdmin
            modoDemo={modoDemo}
            panorama={panorama}
            aoRecarregar={aoRecarregar}
            avisar={avisar}
          />
        )}
        {aba === "clientes" && (
          <AbaClientesAdmin
            modoDemo={modoDemo}
            panorama={panorama}
            aoRecarregar={aoRecarregar}
            aoInspecionarCliente={aoInspecionarCliente}
            avisar={avisar}
          />
        )}
        {aba === "jobs" && (
          <AbaJobsAdmin
            modoDemo={modoDemo}
            panorama={panorama}
            aoRecarregar={aoRecarregar}
            avisar={avisar}
          />
        )}
        {aba === "entregas" && (
          <AbaEntregasAdmin
            modoDemo={modoDemo}
            panorama={panorama}
            aoRecarregar={aoRecarregar}
            avisar={avisar}
          />
        )}
        {aba === "revisoes" && (
          <AbaRevisoesAdmin
            modoDemo={modoDemo}
            panorama={panorama}
            aoRecarregar={aoRecarregar}
            avisar={avisar}
          />
        )}
      </div>
    </div>
  );
}

function AbaContasAdmin({
  modoDemo,
  panorama,
  aoRecarregar,
  avisar,
}: {
  modoDemo: ModoDemo;
  panorama: EstadoDemo;
  aoRecarregar: () => Promise<void>;
  avisar: (msg: string) => void;
}) {
  const [emailConvite, setEmailConvite] = useState("");
  const [clienteConvite, setClienteConvite] = useState(
    panorama.clientes[0]?.id ?? "",
  );
  const [ateConvite, setAteConvite] = useState("");
  const [salvandoConvite, setSalvandoConvite] = useState(false);

  async function handleCriarConvite(e: React.FormEvent) {
    e.preventDefault();
    setSalvandoConvite(true);
    try {
      await salvarConvitePorEmailAdmin({
        modoDemo,
        email: emailConvite,
        nivel: "cliente",
        clienteId: clienteConvite || null,
        ate: ateConvite || null,
      });
      setEmailConvite("");
      setAteConvite("");
      await aoRecarregar();
      avisar("E-mail pré-autorizado. No primeiro login ele já entra como cliente.");
    } catch (err) {
      avisar(
        err instanceof Error ? err.message : "Erro ao salvar pré-autorização.",
      );
    } finally {
      setSalvandoConvite(false);
    }
  }

  return (
    <div className="space-y-12">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">
          Contas que já entraram ({panorama.usuarios.length})
        </h2>
        <p className="mt-1 text-sm text-muted">
          Defina o nível de cada conta, vincule à página do cliente correspondente
          e informe a data de término do contrato (vazio = sem prazo).
        </p>

        <div className="mt-6 divide-y divide-foreground/10 border-y border-foreground/10">
          {panorama.usuarios.map((u) => (
            <LinhaContaAdmin
              key={u.uid}
              usuario={u}
              clientes={panorama.clientes}
              modoDemo={modoDemo}
              aoRecarregar={aoRecarregar}
              avisar={avisar}
            />
          ))}
        </div>
      </div>

      {/* Pré-liberação antes do primeiro login */}
      <div className="grid gap-10 border-t border-foreground/10 pt-10 lg:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Liberar e-mail antes do primeiro login
          </h2>
          <p className="mt-1 text-sm text-muted">
            Cadastre o e-mail Google do cliente antecipadamente para que ele não
            precise passar pela tela de visitante.
          </p>

          <form onSubmit={handleCriarConvite} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs text-muted">
                E-mail Google do cliente
              </label>
              <input
                type="email"
                required
                value={emailConvite}
                onChange={(e) => setEmailConvite(e.target.value)}
                placeholder="cliente@empresa.com.br"
                className="mt-1 h-11 w-full rounded-xl border border-foreground/15 bg-transparent px-3.5 text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-muted">
                  Página do cliente
                </label>
                <select
                  value={clienteConvite}
                  onChange={(e) => setClienteConvite(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-foreground/15 bg-background px-3 text-sm"
                >
                  {panorama.clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-muted">
                  Fim do contrato (opcional)
                </label>
                <input
                  type="date"
                  value={ateConvite}
                  onChange={(e) => setAteConvite(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-foreground/15 bg-transparent px-3 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={salvandoConvite || panorama.clientes.length === 0}
              className="inline-flex h-11 items-center rounded-full bg-foreground px-6 text-xs font-medium text-background disabled:opacity-40"
            >
              Pré-autorizar e-mail
            </button>
          </form>
        </div>

        <div>
          <h3 className="text-xs uppercase tracking-[0.25em] text-muted">
            Convites aguardando primeiro login ({panorama.convites.length})
          </h3>
          {panorama.convites.length === 0 ? (
            <p className="mt-4 text-sm text-muted">
              Nenhum e-mail pré-cadastrado pendente no momento.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-foreground/10 border-y border-foreground/10">
              {panorama.convites.map((c) => {
                const nomeCliente =
                  panorama.clientes.find((cl) => cl.id === c.clienteId)?.nome ??
                  c.clienteId ??
                  "—";
                return (
                  <li
                    key={c.email}
                    className="flex items-center justify-between gap-4 py-3.5 text-sm"
                  >
                    <div>
                      <p className="font-medium">{c.email}</p>
                      <p className="text-xs text-muted">
                        Cliente: {nomeCliente}
                        {c.ate ? ` · Até ${dataLocal(c.ate)}` : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await removerConviteAdmin(modoDemo, c.email);
                        await aoRecarregar();
                        avisar("Convite removido.");
                      }}
                      className="min-h-11 px-2 text-xs text-muted underline underline-offset-4 hover:text-foreground"
                    >
                      Remover
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function LinhaContaAdmin({
  usuario,
  clientes,
  modoDemo,
  aoRecarregar,
  avisar,
}: {
  usuario: ContaUsuario;
  clientes: FichaCliente[];
  modoDemo: ModoDemo;
  aoRecarregar: () => Promise<void>;
  avisar: (msg: string) => void;
}) {
  const [nivel, setNivel] = useState<NivelConta>(usuario.nivel);
  const [clienteId, setClienteId] = useState<string>(
    usuario.clienteId ?? clientes[0]?.id ?? "",
  );
  const [ate, setAte] = useState<string>(
    usuario.ate ? dataLocal(usuario.ate) : "",
  );
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    setSalvando(true);
    try {
      await atualizarPermissaoUsuarioAdmin({
        modoDemo,
        uid: usuario.uid,
        nivel,
        clienteId: nivel === "cliente" ? clienteId || null : null,
        ate: ate || null,
      });
      await aoRecarregar();
      avisar(`Permissão de ${usuario.nome || usuario.email} atualizada.`);
    } catch (err) {
      avisar(err instanceof Error ? err.message : "Erro ao atualizar conta.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="grid items-center gap-4 py-5 lg:grid-cols-[1.2fr_2fr_auto]">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium text-foreground">
            {usuario.nome || "Sem nome"}
          </p>
          {usuario.pedidoEm && usuario.nivel === "visitante" && (
            <span className="rounded-full bg-foreground px-2.5 py-0.5 text-[10px] font-medium uppercase text-background">
              Pediu acesso
            </span>
          )}
        </div>
        <p className="text-xs text-muted">{usuario.email}</p>
        {usuario.empresaInformada && (
          <p className="mt-0.5 text-xs text-foreground">
            Projeto informado: {usuario.empresaInformada}
          </p>
        )}
        <p className="mt-0.5 font-mono text-[11px] text-muted">
          Último acesso: {formatarDataHora(usuario.ultimoAcesso)}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="block text-[11px] text-muted">Nível</label>
          <select
            value={nivel}
            onChange={(e) => setNivel(e.target.value as NivelConta)}
            className="mt-1 h-10 w-full rounded-xl border border-foreground/15 bg-background px-3 text-xs"
          >
            <option value="visitante">Visitante (bloqueado)</option>
            <option value="cliente">Cliente (com contrato)</option>
            <option value="admin">Administrador</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] text-muted">
            Página vinculada
          </label>
          <select
            value={nivel === "cliente" ? clienteId : ""}
            disabled={nivel !== "cliente"}
            onChange={(e) => setClienteId(e.target.value)}
            className="mt-1 h-10 w-full rounded-xl border border-foreground/15 bg-background px-3 text-xs disabled:opacity-40"
          >
            {nivel !== "cliente" && <option value="">—</option>}
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] text-muted">
            Válido até (opcional)
          </label>
          <input
            type="date"
            value={ate}
            disabled={nivel !== "cliente"}
            onChange={(e) => setAte(e.target.value)}
            className="mt-1 h-10 w-full rounded-xl border border-foreground/15 bg-transparent px-3 text-xs disabled:opacity-40"
          />
        </div>
      </div>

      <div>
        <button
          type="button"
          disabled={salvando}
          onClick={salvar}
          className="inline-flex h-10 items-center rounded-full border border-foreground/25 px-5 text-xs font-medium transition-colors hover:border-foreground hover:bg-foreground hover:text-background disabled:opacity-40"
        >
          {salvando ? "Salvando…" : "Salvar"}
        </button>
      </div>
    </div>
  );
}

function criarFichaVazia(): FichaCliente {
  return {
    id: "",
    nome: "",
    responsavel: "",
    statusContrato: "ativo",
    ate: null,
    resumoContrato: "",
    avisoEditor: "",
    cronograma: [],
    linksUteis: [],
    pastaEntradaUrl: "",
    atualizadoEm: new Date().toISOString(),
  };
}

function AbaClientesAdmin({
  modoDemo,
  panorama,
  aoRecarregar,
  aoInspecionarCliente,
  avisar,
}: {
  modoDemo: ModoDemo;
  panorama: EstadoDemo;
  aoRecarregar: () => Promise<void>;
  aoInspecionarCliente: (clienteId: string) => void;
  avisar: (msg: string) => void;
}) {
  const [ficha, setFicha] = useState<FichaCliente>(
    () => panorama.clientes[0] ?? criarFichaVazia(),
  );
  const [novoMarcoTitulo, setNovoMarcoTitulo] = useState("");
  const [novoMarcoPrazo, setNovoMarcoPrazo] = useState("");
  const [novoLinkRotulo, setNovoLinkRotulo] = useState("");
  const [novoLinkUrl, setNovoLinkUrl] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function handleSalvarFicha(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    try {
      await salvarFichaClienteAdmin(modoDemo, ficha);
      await aoRecarregar();
      avisar(`Ficha do cliente "${ficha.nome}" salva.`);
    } catch (err) {
      avisar(err instanceof Error ? err.message : "Erro ao salvar cliente.");
    } finally {
      setSalvando(false);
    }
  }

  function adicionarMarco() {
    if (!novoMarcoTitulo.trim()) return;
    const item: ItemCronograma = {
      id: `m-${Date.now()}`,
      titulo: novoMarcoTitulo.trim(),
      prazo: novoMarcoPrazo.trim() || "Em aberto",
      concluido: false,
    };
    setFicha({ ...ficha, cronograma: [...ficha.cronograma, item] });
    setNovoMarcoTitulo("");
    setNovoMarcoPrazo("");
  }

  function adicionarLink() {
    if (!novoLinkRotulo.trim() || !novoLinkUrl.trim()) return;
    const item: LinkUtil = {
      id: `l-${Date.now()}`,
      rotulo: novoLinkRotulo.trim(),
      url: novoLinkUrl.trim(),
    };
    setFicha({ ...ficha, linksUteis: [...ficha.linksUteis, item] });
    setNovoLinkRotulo("");
    setNovoLinkUrl("");
  }

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setFicha(criarFichaVazia())}
          className="inline-flex h-10 w-full items-center justify-center rounded-full border border-foreground/25 px-4 text-xs font-medium transition-colors hover:border-foreground"
        >
          + Cadastrar novo cliente
        </button>

        <div className="divide-y divide-foreground/10 border-y border-foreground/10">
          {panorama.clientes.map((c) => (
            <div
              key={c.id}
              className={`flex items-center justify-between gap-2 py-3.5 px-2 ${
                ficha.id === c.id ? "bg-foreground/[0.05]" : ""
              }`}
            >
              <button
                type="button"
                onClick={() => setFicha(c)}
                className="text-left"
              >
                <p className="text-sm font-medium">{c.nome}</p>
                <p className="font-mono text-[11px] text-muted">ID: {c.id}</p>
              </button>
              <button
                type="button"
                onClick={() => aoInspecionarCliente(c.id)}
                className="text-xs text-muted underline underline-offset-4 hover:text-foreground"
              >
                Abrir página
              </button>
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSalvarFicha} className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-muted">
              Nome da marca / cliente
            </label>
            <input
              type="text"
              required
              value={ficha.nome}
              onChange={(e) => setFicha({ ...ficha, nome: e.target.value })}
              placeholder="Ex.: Rota Horizonte"
              className="mt-1 h-11 w-full rounded-xl border border-foreground/15 bg-transparent px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-muted">
              Responsável pelo projeto
            </label>
            <input
              type="text"
              value={ficha.responsavel}
              onChange={(e) =>
                setFicha({ ...ficha, responsavel: e.target.value })
              }
              placeholder="Ex.: Lia"
              className="mt-1 h-11 w-full rounded-xl border border-foreground/15 bg-transparent px-3.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-muted">
              Situação do contrato
            </label>
            <select
              value={ficha.statusContrato}
              onChange={(e) =>
                setFicha({
                  ...ficha,
                  statusContrato:
                    e.target.value as FichaCliente["statusContrato"],
                })
              }
              className="mt-1 h-11 w-full rounded-xl border border-foreground/15 bg-background px-3 text-sm"
            >
              <option value="ativo">Ativo</option>
              <option value="pausado">Pausado</option>
              <option value="encerrado">Encerrado</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-muted">
              Vigência do contrato até
            </label>
            <input
              type="date"
              value={ficha.ate ? dataLocal(ficha.ate) : ""}
              onChange={(e) =>
                setFicha({ ...ficha, ate: e.target.value || null })
              }
              className="mt-1 h-11 w-full rounded-xl border border-foreground/15 bg-transparent px-3.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-muted">
            Resumo do pacote / escopo contratado
          </label>
          <textarea
            rows={2}
            value={ficha.resumoContrato}
            onChange={(e) =>
              setFicha({ ...ficha, resumoContrato: e.target.value })
            }
            placeholder="Ex.: 8 vídeos verticais + 2 carrosséis mensais…"
            className="mt-1 w-full rounded-2xl border border-foreground/15 bg-transparent p-3.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs text-muted">
            Aviso da edição (aparece em destaque no topo do painel do cliente)
          </label>
          <textarea
            rows={2}
            value={ficha.avisoEditor}
            onChange={(e) =>
              setFicha({ ...ficha, avisoEditor: e.target.value })
            }
            placeholder="Recado rápido sobre entregas da semana, captação ou prazos…"
            className="mt-1 w-full rounded-2xl border border-foreground/15 bg-transparent p-3.5 text-sm"
          />
        </div>

        {/* Cronograma */}
        <div className="border-t border-foreground/10 pt-6">
          <h3 className="text-xs uppercase tracking-[0.22em] text-muted">
            Cronograma visível para o cliente
          </h3>
          <ul className="mt-3 divide-y divide-foreground/10">
            {ficha.cronograma.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-2 text-sm"
              >
                <label className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={item.concluido}
                    onChange={(e) =>
                      setFicha({
                        ...ficha,
                        cronograma: ficha.cronograma.map((x) =>
                          x.id === item.id
                            ? { ...x, concluido: e.target.checked }
                            : x,
                        ),
                      })
                    }
                  />
                  <span className={item.concluido ? "line-through text-muted" : ""}>
                    {item.titulo}
                  </span>
                  <span className="font-mono text-xs text-muted">
                    ({item.prazo})
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFicha({
                      ...ficha,
                      cronograma: ficha.cronograma.filter(
                        (x) => x.id !== item.id,
                      ),
                    })
                  }
                  className="min-h-11 px-2 text-xs text-muted hover:text-foreground"
                >
                  Remover
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex flex-wrap gap-2">
            <input
              type="text"
              value={novoMarcoTitulo}
              onChange={(e) => setNovoMarcoTitulo(e.target.value)}
              placeholder="Etapa (ex.: Entrega dos cortes 01 a 04)"
              className="h-10 flex-1 rounded-xl border border-foreground/15 bg-transparent px-3 text-xs"
            />
            <input
              type="text"
              value={novoMarcoPrazo}
              onChange={(e) => setNovoMarcoPrazo(e.target.value)}
              placeholder="Prazo (ex.: Até 25/12)"
              className="h-10 w-40 rounded-xl border border-foreground/15 bg-transparent px-3 text-xs"
            />
            <button
              type="button"
              onClick={adicionarMarco}
              className="h-10 rounded-full border border-foreground/20 px-4 text-xs font-medium"
            >
              Adicionar etapa
            </button>
          </div>
        </div>

        <label className="block border-t border-foreground/10 pt-6 text-xs text-muted">
          Pasta de entrada no Google Drive (compartilhada só com este cliente)
          <input
            type="url"
            value={ficha.pastaEntradaUrl}
            onChange={(e) =>
              setFicha({ ...ficha, pastaEntradaUrl: e.target.value })
            }
            placeholder="https://drive.google.com/drive/folders/..."
            className="mt-1 h-11 w-full rounded-xl border border-foreground/15 bg-transparent px-3.5 text-sm text-foreground"
          />
          <span className="mt-1.5 block">
            É o destino do botão &quot;Enviar arquivos&quot; do cliente. O site
            só guarda o link: o compartilhamento é feito no Drive.
          </span>
        </label>

        {/* Links úteis */}
        <div className="border-t border-foreground/10 pt-6">
          <h3 className="text-xs uppercase tracking-[0.22em] text-muted">
            Links e pastas do projeto (Drive, briefing, identidade)
          </h3>
          <ul className="mt-3 divide-y divide-foreground/10">
            {ficha.linksUteis.map((l) => (
              <li
                key={l.id}
                className="flex items-center justify-between gap-3 py-2 text-sm"
              >
                <span className="min-w-0 truncate">
                  <strong>{l.rotulo}</strong> ·{" "}
                  <span className="text-xs text-muted">{l.url}</span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFicha({
                      ...ficha,
                      linksUteis: ficha.linksUteis.filter((x) => x.id !== l.id),
                    })
                  }
                  className="min-h-11 shrink-0 px-2 text-xs text-muted hover:text-foreground"
                >
                  Remover
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex flex-wrap gap-2">
            <input
              type="text"
              value={novoLinkRotulo}
              onChange={(e) => setNovoLinkRotulo(e.target.value)}
              placeholder="Título (ex.: Pasta de Brutas no Drive)"
              className="h-10 flex-1 rounded-xl border border-foreground/15 bg-transparent px-3 text-xs"
            />
            <input
              type="url"
              value={novoLinkUrl}
              onChange={(e) => setNovoLinkUrl(e.target.value)}
              placeholder="https://drive.google.com/..."
              className="h-10 flex-1 rounded-xl border border-foreground/15 bg-transparent px-3 text-xs"
            />
            <button
              type="button"
              onClick={adicionarLink}
              className="h-10 rounded-full border border-foreground/20 px-4 text-xs font-medium"
            >
              Adicionar link
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={salvando}
          className="inline-flex h-12 items-center rounded-full bg-foreground px-8 text-sm font-medium text-background disabled:opacity-40"
        >
          {salvando ? "Salvando cliente…" : "Salvar ficha do cliente"}
        </button>
      </form>
    </div>
  );
}

function AbaEntregasAdmin({
  modoDemo,
  panorama,
  aoRecarregar,
  avisar,
}: {
  modoDemo: ModoDemo;
  panorama: EstadoDemo;
  aoRecarregar: () => Promise<void>;
  avisar: (msg: string) => void;
}) {
  const [clienteFiltro, setClienteFiltro] = useState(
    panorama.clientes[0]?.id ?? "",
  );

  const entregasDoCliente = useMemo(
    () =>
      panorama.entregas
        .filter((e) => e.clienteId === clienteFiltro)
        .sort((a, b) => a.numero.localeCompare(b.numero)),
    [panorama.entregas, clienteFiltro],
  );

  const proximoNumero = proximoNumeroEntrega(entregasDoCliente);
  const [form, setForm] = useState<EntregaCliente>(() =>
    entregasDoCliente[0] ?? criarEntregaVazia(clienteFiltro, proximoNumero),
  );
  // Situação no momento em que a entrega foi aberta: diz se o admin mexeu nela ou não
  const [situacaoAoAbrir, setSituacaoAoAbrir] = useState(form.situacao);
  const [salvando, setSalvando] = useState(false);
  // Texto cru do campo de slides: se viesse de form.slides, a linha vazia do Enter sumiria a cada tecla
  const [slidesTexto, setSlidesTexto] = useState(() =>
    form.slides.map((s) => s.url).join("\n"),
  );

  function abrirEntrega(entrega: EntregaCliente) {
    setForm(entrega);
    setSituacaoAoAbrir(entrega.situacao);
    setSlidesTexto(entrega.slides.map((s) => s.url).join("\n"));
  }

  function trocarCliente(novoClienteId: string) {
    setClienteFiltro(novoClienteId);
    const lista = panorama.entregas.filter((e) => e.clienteId === novoClienteId);
    abrirEntrega(
      lista[0] ??
        criarEntregaVazia(novoClienteId, proximoNumeroEntrega(lista)),
    );
  }

  function gerarCarimboNovaVersao() {
    setForm({
      ...form,
      versaoMidia: gerarCarimboVersao("nova versão"),
      situacao: "CONFERIR",
    });
  }

  async function handleSalvarEntrega(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    try {
      const salva = await salvarEntregaAdmin(
        modoDemo,
        { ...form, clienteId: clienteFiltro },
        situacaoAoAbrir,
      );
      abrirEntrega(salva);
      await aoRecarregar();
      avisar(`Entrega #${form.numero} (${form.titulo}) salva.`);
    } catch (err) {
      avisar(err instanceof Error ? err.message : "Erro ao salvar entrega.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[19rem_minmax(0,1fr)]">
      <div className="space-y-4">
        <div>
          <label className="block text-xs text-muted">Cliente selecionado</label>
          <select
            value={clienteFiltro}
            onChange={(e) => trocarCliente(e.target.value)}
            className="mt-1 h-11 w-full rounded-xl border border-foreground/15 bg-background px-3 text-sm font-medium"
          >
            {panorama.clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() =>
            abrirEntrega(criarEntregaVazia(clienteFiltro, proximoNumero))
          }
          className="inline-flex h-10 w-full items-center justify-center rounded-full border border-foreground/25 px-4 text-xs font-medium hover:border-foreground"
        >
          + Nova entrega (#{proximoNumero})
        </button>

        <div className="divide-y divide-foreground/10 border-y border-foreground/10">
          {entregasDoCliente.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => abrirEntrega(item)}
              className={`block w-full py-3.5 px-2 text-left ${
                form.id === item.id ? "bg-foreground/[0.05]" : ""
              }`}
            >
              <div className="flex items-center justify-between text-xs text-muted">
                <span className="font-mono">#{item.numero}</span>
                <span>{item.situacao}</span>
              </div>
              <p className="mt-1 text-sm font-medium">{item.titulo}</p>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSalvarEntrega} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-[7rem_1fr]">
          <div>
            <label className="block text-xs text-muted">Nº (3 dígitos)</label>
            <input
              type="text"
              required
              value={form.numero}
              onChange={(e) => setForm({ ...form, numero: e.target.value })}
              className="mt-1 h-11 w-full rounded-xl border border-foreground/15 bg-transparent px-3 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-muted">
              Título do trabalho
            </label>
            <input
              type="text"
              required
              value={form.titulo}
              onChange={(e) => setForm({ ...form, titulo: e.target.value })}
              placeholder="Ex.: Roteiro Cultural do Museu"
              className="mt-1 h-11 w-full rounded-xl border border-foreground/15 bg-transparent px-3.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-muted">Formato</label>
            <select
              value={form.formato}
              onChange={(e) =>
                setForm({
                  ...form,
                  formato: e.target.value as FormatoEntrega,
                })
              }
              className="mt-1 h-11 w-full rounded-xl border border-foreground/15 bg-background px-3 text-sm"
            >
              <option value="video_vertical">Vídeo vertical (9:16)</option>
              <option value="video_horizontal">Vídeo horizontal (16:9)</option>
              <option value="carrossel">Carrossel de imagens</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-muted">Situação</label>
            <select
              value={form.situacao}
              onChange={(e) =>
                setForm({
                  ...form,
                  situacao: e.target.value as SituacaoEntrega,
                })
              }
              className="mt-1 h-11 w-full rounded-xl border border-foreground/15 bg-background px-3 text-sm"
            >
              <option value="RECEBIDO">RECEBIDO</option>
              <option value="EM_EDICAO">EM EDIÇÃO</option>
              <option value="CONFERIR">CONFERIR (Para aprovar)</option>
              <option value="AJUSTAR">AJUSTAR</option>
              <option value="PRONTO">PRONTO (Aprovado)</option>
              <option value="PUBLICADO">PUBLICADO</option>
            </select>
          </div>
        </div>

        {form.formato !== "carrossel" ? (
          <div>
            <label className="block text-xs text-muted">
              Link ou ID da Prévia Leve (Google Drive ou URL direta .mp4)
            </label>
            <input
              type="text"
              value={form.previaUrl}
              onChange={(e) => setForm({ ...form, previaUrl: e.target.value })}
              placeholder="https://drive.google.com/file/d/... ou /videos/exemplo.mp4"
              className="mt-1 h-11 w-full rounded-xl border border-foreground/15 bg-transparent px-3.5 text-sm"
            />
          </div>
        ) : (
          <div>
            <label className="block text-xs text-muted">
              URLs dos slides do carrossel (uma por linha)
            </label>
            <textarea
              rows={3}
              value={slidesTexto}
              onChange={(e) => {
                setSlidesTexto(e.target.value);
                const linhas = e.target.value
                  .split("\n")
                  .map((l) => l.trim())
                  .filter(Boolean);
                setForm({
                  ...form,
                  slides: linhas.map((url, idx) => ({
                    ordem: idx + 1,
                    url,
                  })),
                });
              }}
              placeholder="Cole um link de imagem (Drive ou URL) por linha…"
              className="mt-1 w-full rounded-2xl border border-foreground/15 bg-transparent p-3.5 font-mono text-xs"
            />
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-muted">
              Link do Arquivo Final em Alta (para download)
            </label>
            <input
              type="text"
              value={form.altaUrl}
              onChange={(e) => setForm({ ...form, altaUrl: e.target.value })}
              placeholder="https://drive.google.com/file/d/..."
              className="mt-1 h-11 w-full rounded-xl border border-foreground/15 bg-transparent px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-muted">
              Carimbo de versão (muda ao subir corte novo)
            </label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                required
                value={form.versaoMidia}
                onChange={(e) =>
                  setForm({ ...form, versaoMidia: e.target.value })
                }
                className="h-11 min-w-0 flex-1 rounded-xl border border-foreground/15 bg-transparent px-3 font-mono text-xs"
              />
              <button
                type="button"
                onClick={gerarCarimboNovaVersao}
                className="shrink-0 rounded-full border border-foreground/20 px-3.5 text-xs font-medium hover:border-foreground"
              >
                Nova versão
              </button>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs text-muted">
            Legenda da publicação (pronta para o cliente aprovar e copiar)
          </label>
          <textarea
            rows={4}
            value={form.legendaPost}
            onChange={(e) =>
              setForm({ ...form, legendaPost: e.target.value })
            }
            placeholder="Texto da legenda do post…"
            className="mt-1 w-full rounded-2xl border border-foreground/15 bg-transparent p-3.5 text-sm leading-relaxed"
          />
        </div>

        <button
          type="submit"
          disabled={salvando || !clienteFiltro}
          className="inline-flex h-12 items-center rounded-full bg-foreground px-8 text-sm font-medium text-background disabled:opacity-40"
        >
          {salvando ? "Salvando entrega…" : "Salvar entrega"}
        </button>
      </form>
    </div>
  );
}

function AbaJobsAdmin({
  modoDemo,
  panorama,
  aoRecarregar,
  avisar,
}: {
  modoDemo: ModoDemo;
  panorama: EstadoDemo;
  aoRecarregar: () => Promise<void>;
  avisar: (msg: string) => void;
}) {
  const [apenasNovos, setApenasNovos] = useState(true);
  // Um por vez na fila inteira: dois aceites juntos pegariam o mesmo número de entrega
  const [ocupado, setOcupado] = useState(false);

  // Mais antigo primeiro. Rascunho ainda é do cliente e não aparece aqui
  const jobs = panorama.jobs
    .filter((j) =>
      apenasNovos ? j.situacao === "ENVIADO" : j.situacao !== "RASCUNHO",
    )
    .sort((a, b) => (a.enviadoEm ?? "").localeCompare(b.enviadoEm ?? ""));

  async function executar(acao: () => Promise<void>, mensagem: string) {
    if (ocupado) return;
    setOcupado(true);
    try {
      await acao();
      await aoRecarregar();
      avisar(mensagem);
    } catch (err) {
      avisar(err instanceof Error ? err.message : "Erro ao responder o job.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Jobs novos</h2>
          <p className="mt-1 text-sm text-muted">
            Aceitar cria a entrega em RECEBIDO com o próximo número. O material
            fica na pasta de entrada até você mover para a pasta do job.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setApenasNovos((v) => !v)}
          className="inline-flex h-9 items-center rounded-full border border-foreground/20 px-4 text-xs font-medium"
        >
          {apenasNovos ? "Mostrando apenas novos" : "Mostrando todos os jobs"}
        </button>
      </div>

      {panorama.falhaAoLerJobs && (
        <p
          role="alert"
          className="border-l-2 border-red-700 py-1 pl-4 text-sm text-red-800"
        >
          Não foi possível ler os jobs de um ou mais clientes. Esta lista pode
          estar incompleta: atualize a página para tentar de novo.
        </p>
      )}

      {jobs.length === 0 ? (
        <p className="border-y border-foreground/10 py-12 text-sm text-muted">
          Nenhum job {apenasNovos ? "novo" : "enviado"} neste momento.
        </p>
      ) : (
        <div className="divide-y divide-foreground/10 border-y border-foreground/10">
          {jobs.map((job) => (
            <LinhaJobAdmin
              key={job.id}
              job={job}
              cliente={panorama.clientes.find((c) => c.id === job.clienteId)}
              numeroEntrega={
                panorama.entregas.find((e) => e.id === job.entregaId)?.numero
              }
              ocupado={ocupado}
              aoAceitar={() =>
                executar(
                  () => aceitarJobAdmin(modoDemo, job.clienteId, job.id),
                  `Job "${job.titulo}" aceito. A entrega já está em "Entregas e vídeos".`,
                )
              }
              aoRecusar={(motivo) =>
                executar(
                  () =>
                    recusarJobAdmin(modoDemo, job.clienteId, job.id, motivo),
                  `Job "${job.titulo}" recusado. O cliente vê o motivo na página dele.`,
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function LinhaJobAdmin({
  job,
  cliente,
  numeroEntrega,
  ocupado,
  aoAceitar,
  aoRecusar,
}: {
  job: JobCliente;
  cliente: FichaCliente | undefined;
  numeroEntrega: string | undefined;
  ocupado: boolean;
  aoAceitar: () => void;
  aoRecusar: (motivo: string) => void;
}) {
  const [motivo, setMotivo] = useState("");

  return (
    <div className="grid grid-cols-1 gap-6 py-6 lg:grid-cols-[1.15fr_1fr]">
      <div className="min-w-0 space-y-3">
        <div>
          <p className="font-mono text-xs text-muted">
            {cliente?.nome ?? job.clienteId} · enviado em{" "}
            {formatarDataHora(job.enviadoEm)}
          </p>
          <h3 className="mt-1 break-words text-lg font-medium tracking-tight">
            {job.titulo}
          </h3>
        </div>
        <DetalhesJob job={job} />
        {cliente?.pastaEntradaUrl ? (
          <a
            href={cliente.pastaEntradaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-foreground/20 px-4 text-xs font-medium"
          >
            Abrir pasta de entrada <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <p className="text-xs text-muted">
            Este cliente ainda não tem pasta de entrada. Cadastre o link em
            Clientes e contratos.
          </p>
        )}
      </div>

      {job.situacao === "ENVIADO" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            aoRecusar(motivo);
          }}
          className="space-y-3"
        >
          <button
            type="button"
            disabled={ocupado}
            onClick={aoAceitar}
            className="inline-flex h-11 items-center rounded-full bg-foreground px-6 text-sm font-medium text-background disabled:opacity-40"
          >
            Aceitar e criar entrega
          </button>
          <label className="block text-xs text-muted">
            Ou recuse, com o motivo que o cliente vai ler
            <textarea
              rows={2}
              required
              maxLength={LIMITES_JOB.motivoRecusa}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-foreground/15 bg-transparent p-3 text-sm text-foreground"
            />
          </label>
          <button
            type="submit"
            disabled={ocupado}
            className="inline-flex h-11 items-center rounded-full border border-foreground/20 px-6 text-sm font-medium disabled:opacity-40"
          >
            Recusar
          </button>
        </form>
      ) : (
        <div className="text-sm">
          <p className="font-medium">
            {rotuloSituacaoJob(job.situacao)}
            {numeroEntrega ? ` · entrega #${numeroEntrega}` : ""}
          </p>
          {job.motivoRecusa && (
            <p className="mt-1 text-muted">{job.motivoRecusa}</p>
          )}
        </div>
      )}
    </div>
  );
}

function AbaRevisoesAdmin({
  modoDemo,
  panorama,
  aoRecarregar,
  avisar,
}: {
  modoDemo: ModoDemo;
  panorama: EstadoDemo;
  aoRecarregar: () => Promise<void>;
  avisar: (msg: string) => void;
}) {
  const [apenasPendentes, setApenasPendentes] = useState(true);

  const itens = useMemo(() => {
    const acumulador: {
      nomeCliente: string;
      entrega: EntregaCliente;
      revisao: EstadoDemo["revisoesPorEntrega"][string][number];
    }[] = [];

    for (const entrega of panorama.entregas) {
      const nomeCliente =
        panorama.clientes.find((c) => c.id === entrega.clienteId)?.nome ??
        entrega.clienteId;
      const lista = panorama.revisoesPorEntrega[entrega.id] ?? [];
      for (const rev of lista) {
        if (rev.tipo !== "AJUSTE") continue;
        if (
          apenasPendentes &&
          rev.situacao !== "ABERTO" &&
          rev.situacao !== "DUVIDA"
        ) {
          continue;
        }
        acumulador.push({ nomeCliente, entrega, revisao: rev });
      }
    }
    return acumulador;
  }, [panorama, apenasPendentes]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Pedidos de ajuste dos clientes
          </h2>
          <p className="mt-1 text-sm text-muted">
            Responda como FEITO ou DÚVIDA. O texto aparece na hora dentro da
            entrega para o cliente ler.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setApenasPendentes((v) => !v)}
          className="inline-flex h-9 items-center rounded-full border border-foreground/20 px-4 text-xs font-medium"
        >
          {apenasPendentes
            ? "Mostrando apenas pendentes"
            : "Mostrando todo o histórico"}
        </button>
      </div>

      {itens.length === 0 ? (
        <p className="border-y border-foreground/10 py-12 text-sm text-muted">
          Nenhum pedido de ajuste pendente neste momento.
        </p>
      ) : (
        <div className="divide-y divide-foreground/10 border-y border-foreground/10">
          {itens.map(({ nomeCliente, entrega, revisao }) => (
            <LinhaRevisaoAdmin
              key={revisao.id}
              nomeCliente={nomeCliente}
              entrega={entrega}
              revisao={revisao}
              modoDemo={modoDemo}
              aoRecarregar={aoRecarregar}
              avisar={avisar}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function LinhaRevisaoAdmin({
  nomeCliente,
  entrega,
  revisao,
  modoDemo,
  aoRecarregar,
  avisar,
}: {
  nomeCliente: string;
  entrega: EntregaCliente;
  revisao: EstadoDemo["revisoesPorEntrega"][string][number];
  modoDemo: ModoDemo;
  aoRecarregar: () => Promise<void>;
  avisar: (msg: string) => void;
}) {
  const [resposta, setResposta] = useState(revisao.resposta);
  const [salvando, setSalvando] = useState(false);

  async function responder(
    situacao: "FEITO" | "DUVIDA" | "ENCERRADO" | "ABERTO",
  ) {
    setSalvando(true);
    try {
      await responderRevisaoAdmin({
        modoDemo,
        clienteId: entrega.clienteId,
        entregaId: entrega.id,
        revisaoId: revisao.id,
        situacao,
        resposta,
      });
      await aoRecarregar();
      avisar(
        entrega.situacao === "AJUSTAR"
          ? `Revisão marcada como ${situacao}. A entrega segue em ajuste até você salvar a versão nova ou mudar a situação para CONFERIR.`
          : `Revisão marcada como ${situacao}.`,
      );
    } catch (err) {
      avisar(err instanceof Error ? err.message : "Erro ao responder revisão.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="grid gap-6 py-6 lg:grid-cols-[1.15fr_1fr]">
      <div>
        <p className="font-mono text-xs text-muted">
          {nomeCliente} · #{entrega.numero} {entrega.titulo}
        </p>
        <p className="mt-1 font-mono text-xs text-foreground">
          {revisao.onde}
          {revisao.tempoOuSlide ? ` · ${revisao.tempoOuSlide}` : ""}
          {revisao.ponto
            ? ` (${revisao.ponto.x}%, ${revisao.ponto.y}%)`
            : ""}{" "}
          · {revisao.assunto} · [{revisao.situacao}]
        </p>
        <p className="mt-2 text-base text-foreground">{revisao.pedido}</p>
        <p className="mt-1 text-xs text-muted">
          Enviado por {revisao.autorNome} em{" "}
          {formatarDataHora(revisao.criadoEm)} (versão {revisao.versaoVista})
        </p>
      </div>

      <div className="space-y-3">
        <textarea
          rows={2}
          value={resposta}
          onChange={(e) => setResposta(e.target.value)}
          placeholder="Escreva a resposta curta que o cliente vai ler…"
          className="w-full rounded-2xl border border-foreground/15 bg-transparent p-3 text-sm"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={salvando}
            onClick={() => responder("FEITO")}
            className="inline-flex h-9 items-center rounded-full bg-foreground px-4 text-xs font-medium text-background disabled:opacity-40"
          >
            Marcar FEITO
          </button>
          <button
            type="button"
            disabled={salvando}
            onClick={() => responder("DUVIDA")}
            className="inline-flex h-9 items-center rounded-full border border-foreground/20 px-4 text-xs font-medium disabled:opacity-40"
          >
            Marcar DÚVIDA
          </button>
          <button
            type="button"
            disabled={salvando}
            onClick={() => responder("ENCERRADO")}
            className="inline-flex h-9 items-center rounded-full border border-foreground/15 px-4 text-xs text-muted disabled:opacity-40"
          >
            Encerrar
          </button>
        </div>
      </div>
    </div>
  );
}
