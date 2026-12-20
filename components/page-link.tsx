import type { ComponentProps } from "react";
import { basePath } from "@/lib/site";

/**
 * Link entre páginas do site. É um <a> comum de propósito: com o `next/link`,
 * em conexão lenta o clique não dava sinal nenhum enquanto a página não chegava.
 */
export function PageLink({
  href,
  ...props
}: Omit<ComponentProps<"a">, "href"> & { href: string }) {
  return <a href={`${basePath}${href}`} {...props} />;
}
