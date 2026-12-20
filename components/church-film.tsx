import { videoUrl } from "@/lib/site";

// Dois players, um por formato: cada um com a sua capa. Nada é baixado antes do play.
// A troca é em 1024 px para não acontecer ao girar um celular com o vídeo tocando.
const versoes = [
  {
    arquivo: "igrejas-vertical",
    classe: "mx-auto aspect-[9/16] max-w-sm lg:hidden",
  },
  { arquivo: "igrejas-horizontal", classe: "hidden aspect-video lg:block" },
];

export function ChurchFilm() {
  return versoes.map((v) => (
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
  ));
}
