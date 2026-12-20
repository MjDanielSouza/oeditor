import { videoUrl } from "@/lib/site";

const servicos = [
  { titulo: "News semanal", texto: "Os avisos da igreja com cara de TV." },
  { titulo: "Cortes para as redes", texto: "A mensagem do culto em vídeos curtos." },
  { titulo: "Vinheta e artes", texto: "A identidade da sua igreja em cada peça." },
  {
    titulo: "Projetos especiais",
    texto: "Eventos, treinamentos, videoaulas e a história da igreja.",
  },
];

const whatsapp = `https://wa.me/5541988684606?text=${encodeURIComponent(
  "Olá, Daniel! Vi seu site e quero saber sobre a edição para a minha igreja.",
)}`;

// Dois players, um por formato: cada um com a sua capa. Nada é baixado antes do play.
// A troca é em 1024 px para não acontecer ao girar um celular com o vídeo tocando.
const versoes = [
  {
    arquivo: "igrejas-vertical",
    classe: "mx-auto aspect-[9/16] max-w-sm lg:hidden",
  },
  { arquivo: "igrejas-horizontal", classe: "hidden aspect-video lg:block" },
];

export function ChurchSection() {
  return (
    <section id="igrejas" className="bg-foreground text-background">
      <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 sm:py-28">
        <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-end lg:gap-20">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-background/65">
              Para igrejas
            </p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              A mensagem pode ir além das quatro paredes
            </h2>
          </div>
          <p className="max-w-lg text-base leading-relaxed text-background/75">
            Você grava o culto, eu cuido da edição. Um pacote toda semana para
            manter a igreja informada e levar a mensagem a quem está longe.
          </p>
        </div>

        <div className="mt-12">
          {versoes.map((v) => (
            <video
              key={v.arquivo}
              src={videoUrl(`/videos/${v.arquivo}.mp4`)}
              poster={videoUrl(`/videos/${v.arquivo}.webp`)}
              controls
              playsInline
              preload="none"
              aria-label="Filme de apresentação da edição de vídeo para igrejas"
              className={`w-full rounded-[2rem] bg-black object-cover ${v.classe}`}
            />
          ))}
        </div>

        <dl className="mt-12 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {servicos.map((s) => (
            <div key={s.titulo}>
              <dt className="text-lg font-medium tracking-tight">{s.titulo}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-background/70">
                {s.texto}
              </dd>
            </div>
          ))}
        </dl>

        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-12 inline-flex h-12 items-center rounded-full bg-background px-7 text-sm font-medium text-foreground transition-transform hover:scale-[1.02]"
        >
          Conversar no WhatsApp
        </a>
      </div>
    </section>
  );
}
