import { obterAuth } from "@/lib/firebase";
import { videoUrl } from "@/lib/site";

const DRIVE_PROXY_URL = (
  process.env.NEXT_PUBLIC_DRIVE_PROXY_URL ?? ""
).replace(/\/$/, "");

export function extrairDriveId(entrada: string): string {
  const limpo = (entrada || "").trim();
  if (!limpo) return "";

  const matchArquivo = limpo.match(/\/file\/d\/([a-zA-Z0-9_-]{20,})/);
  if (matchArquivo) return matchArquivo[1];

  const matchParam = limpo.match(/[?&]id=([a-zA-Z0-9_-]{20,})/);
  if (matchParam) return matchParam[1];

  if (/^[a-zA-Z0-9_-]{25,}$/.test(limpo) && !limpo.includes("/")) {
    return limpo;
  }

  return "";
}

/**
 * Link limpo de uma pasta do Drive, ou "" se não for uma. Tira o "/u/0/", que abriria
 * a pasta na conta errada para quem usa mais de uma conta Google.
 */
export function normalizarPastaDrive(entrada: string): string {
  const id = (entrada || "")
    .trim()
    .match(
      /^https:\/\/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([a-zA-Z0-9_-]{10,})(?:[/?#]|$)/,
    )?.[1];
  return id ? `https://drive.google.com/drive/folders/${id}` : "";
}

export function resolverUrlMidia(url: string, driveFileId?: string): string {
  const id = driveFileId || extrairDriveId(url);
  if (id) {
    return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`;
  }
  if (!url) return "";
  if (url.startsWith("/")) {
    return videoUrl(url);
  }
  return url;
}

export function resolverUrlImagem(url: string): string {
  const id = extrairDriveId(url);
  if (id) {
    return `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1200`;
  }
  if (!url) return "";
  if (url.startsWith("/")) {
    return videoUrl(url);
  }
  return url;
}

export function resolverUrlDownloadAlta(url: string): string {
  const id = extrairDriveId(url);
  if (id) {
    return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`;
  }
  if (!url) return "";
  if (url.startsWith("/")) {
    return videoUrl(url);
  }
  return url;
}

export function temProxyDriveConfigurado(): boolean {
  return Boolean(DRIVE_PROXY_URL);
}

/**
 * Busca um vídeo do Google Drive em pedaços de 1 MB via Apps Script
 * (`backend/drive-proxy/Code.gs`) quando o Chrome recusa a reprodução direta (erro 403).
 * A ponte só responde a quem está logado e pode ler a entrega: por isso vão junto o
 * login atual e o caminho da entrega, que ela confere no Firestore.
 */
export async function carregarVideoDriveEmPedacos(
  entrega: { clienteId: string; id: string; drivePreviaId: string },
  onProgresso?: (percentual: number) => void,
): Promise<string> {
  if (!DRIVE_PROXY_URL) {
    throw new Error("Proxy do Google Drive não configurado.");
  }
  const token = await obterAuth().currentUser?.getIdToken();
  if (!token) {
    throw new Error("Entre de novo para abrir a prévia.");
  }
  const driveFileId = entrega.drivePreviaId;
  const quem = { token, clienteId: entrega.clienteId, entregaId: entrega.id };

  const tamanhoBloco = 1024 * 1024; // 1 MB
  const metaResp = await fetch(DRIVE_PROXY_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      acao: "metaVideo",
      fileId: driveFileId,
      ...quem,
    }),
  });
  const meta = (await metaResp.json()) as {
    ok?: boolean;
    tamanho?: number;
    mimeType?: string;
    erro?: string;
  };

  if (!meta.ok || !meta.tamanho) {
    throw new Error(meta.erro || "Não foi possível abrir a prévia do Drive.");
  }

  const totalPartes = Math.ceil(meta.tamanho / tamanhoBloco);
  const partes: Uint8Array[] = new Array(totalPartes);
  let concluidas = 0;

  // Baixa até 3 pedaços simultâneos para reduzir o tempo de abertura (~4s)
  const fila = Array.from({ length: totalPartes }, (_, idx) => idx);
  const trabalhadores = Array.from(
    { length: Math.min(3, totalPartes) },
    async () => {
      while (fila.length > 0) {
        const indice = fila.shift();
        if (indice === undefined) break;
        const inicio = indice * tamanhoBloco;
        const fim = Math.min(inicio + tamanhoBloco, meta.tamanho!) - 1;

        const resp = await fetch(DRIVE_PROXY_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            acao: "parteVideo",
            fileId: driveFileId,
            inicio,
            fim,
            ...quem,
          }),
        });
        const dados = (await resp.json()) as {
          ok?: boolean;
          base64?: string;
          erro?: string;
        };
        if (!dados.ok || !dados.base64) {
          throw new Error(dados.erro || "Falha ao baixar parte do vídeo.");
        }

        const binario = atob(dados.base64);
        const bytes = new Uint8Array(binario.length);
        for (let i = 0; i < binario.length; i += 1) {
          bytes[i] = binario.charCodeAt(i);
        }
        partes[indice] = bytes;
        concluidas += 1;
        onProgresso?.(Math.round((concluidas / totalPartes) * 100));
      }
    },
  );

  await Promise.all(trabalhadores);
  const blob = new Blob(partes as BlobPart[], {
    type: meta.mimeType || "video/mp4",
  });
  return URL.createObjectURL(blob);
}

/** Lê "1:23.4" ou "1:23". O campo é texto livre: qualquer outra coisa devolve null. */
export function lerTempoVideo(texto: string): number | null {
  const partes = texto.trim().match(/^(\d{1,3}):([0-5]\d(?:\.\d+)?)$/);
  return partes ? Number(partes[1]) * 60 + Number(partes[2]) : null;
}

export function formatarTempoVideo(segundos: number): string {
  if (!Number.isFinite(segundos) || segundos < 0) return "0:00.0";
  const min = Math.floor(segundos / 60);
  const resto = segundos - min * 60;
  const segInt = Math.floor(resto);
  const decimo = Math.floor((resto - segInt) * 10);
  return `${min}:${String(segInt).padStart(2, "0")}.${decimo}`;
}
