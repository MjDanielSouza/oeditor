import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { basePath } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://oeditor.com.br"),
  title: "O editor | Edição de vídeo para igrejas, criadores e empresas",
  description:
    "Mande a gravação, ou só o texto e as fotos, e receba o vídeo pronto para publicar. Edição de vídeo por plano para igrejas, criadores e empresas.",
  keywords: ["edição de vídeo", "editor de vídeo", "edição para igrejas", "cortes para Reels e Shorts", "motion design"],
  openGraph: {
    title: "O editor | Edição de vídeo para igrejas, criadores e empresas",
    description:
      "Mande a gravação, ou só o texto e as fotos, e receba o vídeo pronto para publicar. Edição de vídeo por plano para igrejas, criadores e empresas.",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: `${basePath}/photos/venda-compartilhar.jpg`,
        width: 1200,
        height: 630,
        alt: "O editor: Mande bruto. Receba pronto.",
      },
    ],
  },
};

// Google Analytics: só liga com o código de medição (G-...) em NEXT_PUBLIC_GA_ID.
// Registra as visitas e o evento clique_whatsapp, com o texto do botão clicado.
const gaId = /^G-[A-Z0-9]+$/.test(process.env.NEXT_PUBLIC_GA_ID ?? "")
  ? process.env.NEXT_PUBLIC_GA_ID
  : null;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/* O script abaixo tira a classe intro-playing antes de o React assumir a página. */}
      <body suppressHydrationWarning className="flex min-h-full flex-col bg-background text-foreground vc-init intro-playing">
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                var html = document.documentElement;
                html.style.visibility = "hidden";
                function reveal() {
                  html.style.visibility = "";
                  requestAnimationFrame(function () {
                    requestAnimationFrame(function () {
                      document.body.classList.remove("intro-playing");
                    });
                  });
                }
                if (document.readyState === "complete") reveal();
                else {
                  window.addEventListener("load", reveal, { once: true });
                  setTimeout(reveal, 2500);
                }
              })();
            `,
          }}
        />
        <noscript>
          <style>{`html { visibility: visible !important; } body.intro-playing main, body.intro-playing footer { opacity: 1 !important; }`}</style>
        </noscript>
        {children}
        {gaId && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag("js", new Date());
                  gtag("config", "${gaId}");
                  document.addEventListener("click", function (e) {
                    var a = e.target.closest && e.target.closest('a[href*="wa.me"]');
                    if (a) gtag("event", "clique_whatsapp", { botao: a.textContent.trim().slice(0, 80) });
                  });
                `,
              }}
            />
          </>
        )}
      </body>
    </html>
  );
}
