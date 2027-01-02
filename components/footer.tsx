import { Marca } from "@/components/marca";
import { site } from "@/lib/site";

const whatsapp = site.socials.find((s) => s.label === "WhatsApp");

export function Footer() {
  return (
    <footer className="border-t border-foreground/10 bg-background">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row sm:px-10">
        <p className="flex items-center gap-3 text-sm text-muted">
          <Marca className="text-xl text-foreground" />
          © {new Date().getFullYear()}
        </p>
        <p className="flex flex-wrap items-center justify-center gap-x-6 text-sm text-muted">
          {whatsapp && (
            <a
              href={whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 transition-colors hover:text-foreground"
            >
              WhatsApp
            </a>
          )}
          <a href={`mailto:${site.email}`} className="py-3 transition-colors hover:text-foreground">
            {site.email}
          </a>
        </p>
        <a
          href="#"
          className="text-xs uppercase tracking-[0.2em] text-muted transition-colors hover:text-foreground"
        >
          Voltar ao topo ↑
        </a>
      </div>
    </footer>
  );
}
