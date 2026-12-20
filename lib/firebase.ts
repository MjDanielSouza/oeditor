import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

/**
 * Configuração Web pública do Firebase (conforme LOGIN-E-CONTAS.md, seção "Como montar do zero":
 * esses campos identificam o projeto no navegador e não são segredo; quem protege os dados são
 * as regras publicadas em backend/firestore.rules).
 *
 * Podem ser preenchidos via variáveis NEXT_PUBLIC_FIREBASE_* ou diretamente nos fallbacks abaixo
 * quando o projeto Firebase do `oeditor` for criado.
 */
export const FIREBASE_PUBLIC_CONFIG = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
};

export const firebaseConfigurado = Boolean(
  FIREBASE_PUBLIC_CONFIG.apiKey &&
    FIREBASE_PUBLIC_CONFIG.authDomain &&
    FIREBASE_PUBLIC_CONFIG.projectId &&
    FIREBASE_PUBLIC_CONFIG.appId,
);

let appCache: FirebaseApp | null = null;
let authCache: Auth | null = null;
let dbCache: Firestore | null = null;

export function obterFirebaseApp(): FirebaseApp {
  if (!firebaseConfigurado) {
    throw new Error(
      "Firebase ainda não configurado. Preencha as variáveis NEXT_PUBLIC_FIREBASE_*.",
    );
  }
  if (!appCache) {
    appCache =
      getApps().length > 0
        ? getApps()[0]!
        : initializeApp(FIREBASE_PUBLIC_CONFIG);
  }
  return appCache;
}

export function obterAuth(): Auth {
  if (!authCache) {
    authCache = getAuth(obterFirebaseApp());
    authCache.languageCode = "pt-BR";
  }
  return authCache;
}

export function obterDb(): Firestore {
  if (!dbCache) {
    dbCache = getFirestore(obterFirebaseApp());
  }
  return dbCache;
}

export function criarProvedorGoogle(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return provider;
}

/**
 * O modo `?demo=` só é permitido em localhost, exatamente como definido em LOGIN-E-CONTAS.md.
 * No domínio publicado (GitHub Pages), retorna sempre `false`.
 */
export function ehAmbienteLocal(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1";
}

/**
 * Detecta navegadores internos de redes sociais (Instagram, Facebook, LinkedIn, TikTok),
 * onde o login por pop-up do Google costuma ser bloqueado.
 */
export function detectarNavegadorEmbutido(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Instagram|FBAN|FBAV|TikTok|BytedanceWebview|LinkedInApp/i.test(
    navigator.userAgent,
  );
}
