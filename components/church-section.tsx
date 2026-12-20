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

export function ChurchSection() {
  return (
    <section id="igrejas" className="bg-foreground text-background">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 sm:px-10 sm:py-28 md:grid-cols-[0.75fr_1.25fr] lg:gap-20">
        <video
          src={videoUrl("/videos/igrejas.mp4")}
          poster={videoUrl("/videos/igrejas.webp")}
          controls
          playsInline
          preload="none"
          aria-label="Filme de apresentação da edição de vídeo para igrejas"
          className="mx-auto aspect-[9/16] w-full max-w-sm rounded-[2rem] bg-black object-cover"
        />

        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-background/65">
            Para igrejas
          </p>
          <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            A mensagem pode ir além das quatro paredes
          </h2>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-background/75">
            Você grava o culto, eu cuido da edição. Um pacote toda semana para
            manter a igreja informada e levar a mensagem a quem está longe.
          </p>

          <dl className="mt-10 grid gap-x-10 gap-y-6 border-t border-background/15 pt-8 sm:grid-cols-2">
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
            className="mt-10 inline-flex h-12 items-center rounded-full bg-background px-7 text-sm font-medium text-foreground transition-transform hover:scale-[1.02]"
          >
            Conversar no WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
