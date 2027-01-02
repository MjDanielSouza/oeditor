import { Footer } from "@/components/footer";
import { Marca } from "@/components/marca";
import { PageLink } from "@/components/page-link";

export default function NaoEncontrada() {
  return (
    <>
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-start justify-center px-6 py-24 sm:px-10">
        <PageLink href="/" className="text-xl">
          <Marca />
        </PageLink>
        <h1 className="mt-10 text-4xl font-semibold tracking-tight sm:text-6xl">Página não encontrada</h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">
          O endereço pode ter mudado ou o link veio incompleto.
        </p>
        <PageLink
          href="/"
          className="mt-8 inline-flex h-12 items-center rounded-full bg-foreground px-6 font-medium text-background"
        >
          Ir para o início
        </PageLink>
      </main>
      <Footer />
    </>
  );
}
