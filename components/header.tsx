import { PageLink } from "@/components/page-link";
import { site } from "@/lib/site";

const links = [
  { label: "Trabalhos", href: "#trabalhos", hideOnMobile: false },
  { label: "Clientes", href: "#clientes", hideOnMobile: true },
  { label: "Sobre", href: "#sobre", hideOnMobile: true },
  { label: "Contato", href: "#contato", hideOnMobile: true },
];

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-foreground/10 bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-10">
        <a
          href="#inicio"
          className="shrink-0 text-sm font-semibold tracking-tight sm:text-base"
        >
          {site.name}
          <span className="text-muted">.</span>
        </a>

        <div className="flex items-center gap-4 sm:gap-8">
          <ul className="flex items-center gap-4 sm:gap-8">
            {links.map((link) => (
              <li
                key={link.href}
                className={link.hideOnMobile ? "hidden md:block" : "max-[359px]:hidden"}
              >
                <a
                  href={link.href}
                  className="text-xs uppercase tracking-[0.2em] text-muted transition-colors hover:text-foreground sm:text-sm"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <PageLink
            href="/clientes/"
            className="inline-flex h-9 shrink-0 items-center rounded-full border border-foreground/20 px-4 text-xs font-medium tracking-tight text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
          >
            Área do cliente
          </PageLink>
        </div>
      </nav>
    </header>
  );
}
