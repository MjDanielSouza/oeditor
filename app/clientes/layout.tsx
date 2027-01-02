import type { Metadata } from "next";

// A página é "use client" e não pode exportar metadados: o portal fica fora da busca por aqui.
export const metadata: Metadata = {
  title: "Área do cliente | O editor",
  robots: { index: false, follow: false },
};

export default function ClientesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
