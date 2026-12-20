# oeditor

Portfólio de Daniel Souza e área de clientes. Next.js com exportação estática, Firebase Auth e Firestore.

## Rodar

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Para ver a área de clientes sem Firebase, use
`/clientes/?demo=cliente`, `?demo=admin` ou `?demo=visitante` (só em `localhost`).

Para usar o Firebase, copie `.env.example` para `.env.local` e preencha os valores.

## Vídeos

Por padrão os vídeos são servidos de `public/videos/`. Para servi-los de um CDN,
defina a variável de ambiente:

```bash
NEXT_PUBLIC_VIDEO_BASE_URL=https://seu-cdn.com/portfolio
```

A URL é lida em tempo de build. Os arquivos devem manter a estrutura
`videos/<nome>.mp4` sob essa base.

## Deploy

Cada push na `main` publica no GitHub Pages (`.github/workflows/deploy.yml`).
Antes do primeiro deploy:

1. Em Settings > Pages, escolha **GitHub Actions** como origem.
2. Em Settings > Secrets and variables > Actions > **Variables**, cadastre as
   `NEXT_PUBLIC_FIREBASE_*` listadas em `.env.example`.
3. No Firebase, autorize o domínio do site em Authentication > Settings.
