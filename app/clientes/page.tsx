"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Footer } from "@/components/footer";
import { AdminPanel } from "@/components/portal/admin-panel";
import { ClientWorkspace } from "@/components/portal/client-workspace";
import { LoginGate } from "@/components/portal/login-gate";
import { PortalHeader } from "@/components/portal/portal-header";
import { resetarEstadoDemo, type EstadoDemo } from "@/lib/demo-data";
import {
  detectarNavegadorEmbutido,
  ehAmbienteLocal,
  firebaseConfigurado,
} from "@/lib/firebase";
import {
  carregarDadosDoCliente,
  carregarPanoramaAdmin,
  entrarComContaGoogle,
  iniciarObservadorDeConta,
  obterModoDemoAtual,
  registrarPedidoDeAcesso,
  sairDaSessao,
  type DadosPainelCliente,
  type ModoDemo,
} from "@/lib/portal-service";
import { contaEmDia, type ContaUsuario } from "@/lib/portal-types";

function subscribeNoop() {
  return () => {};
}

export default function ClientesPage() {
  const montado = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const ehLocal = useSyncExternalStore(
    subscribeNoop,
    ehAmbienteLocal,
    () => false,
  );
  const navegadorEmbutido = useSyncExternalStore(
    subscribeNoop,
    detectarNavegadorEmbutido,
    () => false,
  );
  const modoDemoUrl = useSyncExternalStore(
    subscribeNoop,
    obterModoDemoAtual,
    () => null,
  );

  const [modoDemoManual, setModoDemoManual] = useState<ModoDemo | undefined>(
    undefined,
  );
  const modoDemo: ModoDemo =
    modoDemoManual !== undefined ? modoDemoManual : modoDemoUrl;

  const [carregandoConta, setCarregandoConta] = useState(true);
  const [conta, setConta] = useState<ContaUsuario | null>(null);
  const [erroAuth, setErroAuth] = useState("");

  // Dados da visão do cliente
  const [dadosCliente, setDadosCliente] = useState<DadosPainelCliente | null>(
    null,
  );
  const [carregandoDados, setCarregandoDados] = useState(false);
  const [erroDados, setErroDados] = useState("");

  // Dados da visão do administrador
  const [panoramaAdmin, setPanoramaAdmin] = useState<EstadoDemo | null>(null);
  const [visaoAdminAtiva, setVisaoAdminAtiva] = useState(true);
  const [clienteInspecionadoAdmin, setClienteInspecionadoAdmin] =
    useState<string>("");

  const carregarContexto = useCallback(
    async (contaAtiva: ContaUsuario | null, demoAtivo: ModoDemo) => {
      if (!contaAtiva) {
        setDadosCliente(null);
        setPanoramaAdmin(null);
        return;
      }

      if (contaAtiva.nivel === "admin") {
        setCarregandoDados(true);
        try {
          const pan = await carregarPanoramaAdmin(demoAtivo);
          setPanoramaAdmin(pan);
          const alvoCliente =
            clienteInspecionadoAdmin || pan.clientes[0]?.id || "";
          if (alvoCliente) {
            setClienteInspecionadoAdmin(alvoCliente);
            const dadosInspecao = await carregarDadosDoCliente(
              demoAtivo,
              alvoCliente,
            );
            setDadosCliente(dadosInspecao);
          }
        } finally {
          setCarregandoDados(false);
        }
        return;
      }

      if (
        contaAtiva.nivel === "cliente" &&
        contaAtiva.clienteId &&
        contaEmDia(contaAtiva.ate)
      ) {
        setCarregandoDados(true);
        try {
          const dados = await carregarDadosDoCliente(
            demoAtivo,
            contaAtiva.clienteId,
          );
          setDadosCliente(dados);
        } finally {
          setCarregandoDados(false);
        }
      } else {
        setDadosCliente(null);
      }
    },
    [clienteInspecionadoAdmin],
  );

  const recarregarContexto = useCallback(
    async (contaAtiva: ContaUsuario | null, demoAtivo: ModoDemo) => {
      try {
        await carregarContexto(contaAtiva, demoAtivo);
        setErroDados("");
      } catch (err) {
        // Mostra a falha na tela e repassa, para quem chamou não anunciar sucesso
        setErroDados(
          err instanceof Error
            ? err.message
            : "Não foi possível carregar os dados.",
        );
        throw err;
      }
    },
    [carregarContexto],
  );

  useEffect(() => {
    if (!montado) return;
    const cancelar = iniciarObservadorDeConta(modoDemo, (novaConta, erro) => {
      setConta(novaConta);
      if (erro) setErroAuth(erro);
      setCarregandoConta(false);
      recarregarContexto(novaConta, modoDemo).catch(() => {});
    });
    return () => cancelar();
  }, [montado, modoDemo, recarregarContexto]);

  function trocarModoDemo(novo: NonNullable<ModoDemo>) {
    if (!ehLocal || typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("demo", novo);
    window.history.replaceState({}, "", url.toString());
    if (novo === "admin") setVisaoAdminAtiva(true);
    setCarregandoConta(true);
    setModoDemoManual(novo);
  }

  function handleResetarDemo() {
    resetarEstadoDemo();
    recarregarContexto(conta, modoDemo).catch(() => {});
  }

  async function handleEntrarGoogle() {
    setErroAuth("");
    try {
      await entrarComContaGoogle();
    } catch (err) {
      setErroAuth(
        err instanceof Error
          ? err.message
          : "Não foi possível concluir o login com Google. Verifique se os pop-ups estão liberados.",
      );
    }
  }

  async function handleSair() {
    if (modoDemo) {
      trocarModoDemo("deslogado");
      return;
    }
    await sairDaSessao();
    setConta(null);
    setDadosCliente(null);
    setPanoramaAdmin(null);
  }

  async function handlePedirAcesso(empresa: string) {
    if (!conta) return;
    const atualizada = await registrarPedidoDeAcesso(
      modoDemo,
      conta.uid,
      empresa,
    );
    setConta(atualizada);
  }

  async function inspecionarClienteComoAdmin(clienteId: string) {
    setClienteInspecionadoAdmin(clienteId);
    setVisaoAdminAtiva(false);
    const dados = await carregarDadosDoCliente(modoDemo, clienteId);
    setDadosCliente(dados);
  }

  const podeVerPainelCliente =
    conta &&
    ((conta.nivel === "cliente" &&
      Boolean(conta.clienteId) &&
      contaEmDia(conta.ate)) ||
      (conta.nivel === "admin" && !visaoAdminAtiva));

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PortalHeader
        conta={conta}
        ehLocal={ehLocal}
        modoDemo={modoDemo}
        visaoAdminAtiva={visaoAdminAtiva}
        aoAlternarVisaoAdmin={
          conta?.nivel === "admin"
            ? () => setVisaoAdminAtiva((v) => !v)
            : undefined
        }
        aoTrocarDemo={trocarModoDemo}
        aoResetarDemo={handleResetarDemo}
        aoSair={handleSair}
      />

      <main className="flex-1">
        {!conta ||
        conta.nivel === "visitante" ||
        (conta.nivel === "cliente" &&
          (!conta.clienteId || !contaEmDia(conta.ate))) ? (
          <LoginGate
            conta={conta}
            carregando={!montado || carregandoConta}
            erroAutenticacao={erroAuth}
            navegadorEmbutido={navegadorEmbutido}
            firebasePronto={firebaseConfigurado}
            ehLocal={ehLocal}
            aoEntrarGoogle={handleEntrarGoogle}
            aoPedirAcesso={handlePedirAcesso}
            aoAbrirDemo={trocarModoDemo}
          />
        ) : conta.nivel === "admin" && visaoAdminAtiva ? (
          panoramaAdmin ? (
            <AdminPanel
              modoDemo={modoDemo}
              panorama={panoramaAdmin}
              aoRecarregar={() => recarregarContexto(conta, modoDemo)}
              aoInspecionarCliente={inspecionarClienteComoAdmin}
            />
          ) : (
            <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10">
              <p className="text-sm uppercase tracking-[0.25em] text-muted">
                {erroDados
                  ? `Não foi possível carregar o painel: ${erroDados}`
                  : "Carregando painel administrativo…"}
              </p>
            </div>
          )
        ) : podeVerPainelCliente && dadosCliente ? (
          <ClientWorkspace
            conta={conta}
            modoDemo={modoDemo}
            dados={dadosCliente}
            aoRecarregarDados={() => recarregarContexto(conta, modoDemo)}
            seletorAdmin={
              conta.nivel === "admin" && panoramaAdmin ? (
                <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-foreground/15 px-5 py-3.5 text-xs">
                  <span className="text-muted">
                    Visualizando página como cliente:
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={clienteInspecionadoAdmin}
                      onChange={(e) =>
                        void inspecionarClienteComoAdmin(e.target.value)
                      }
                      className="h-9 rounded-xl border border-foreground/15 bg-background px-3 text-xs font-medium"
                    >
                      {panoramaAdmin.clientes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nome}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setVisaoAdminAtiva(true)}
                      className="underline underline-offset-4 hover:text-foreground"
                    >
                      Voltar ao painel admin
                    </button>
                  </div>
                </div>
              ) : undefined
            }
          />
        ) : (
          <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10">
            <p className="text-sm text-muted">
              {carregandoDados
                ? "Carregando informações do seu projeto…"
                : erroDados
                  ? `Não foi possível carregar seu projeto: ${erroDados} Atualize a página para tentar de novo.`
                  : "A ficha deste projeto ainda está sendo preparada pelo editor."}
            </p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
