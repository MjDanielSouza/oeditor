/** Peça do portfólio. `slug` é o nome do .mp4 e da capa .webp em /videos/portfolio/. */
export type Project = {
  slug: string;
  title: string;
  tag: string;
};

export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// Origem dos vídeos. Vazio: servidos de `public/` pelo próprio site.
// Definir NEXT_PUBLIC_VIDEO_BASE_URL passa a buscá-los de um CDN externo.
const videoBase = (process.env.NEXT_PUBLIC_VIDEO_BASE_URL ?? "").replace(/\/$/, "");

export function videoUrl(path: string) {
  return `${videoBase || basePath}${path}`;
}

export type Social = {
  label: string;
  href: string;
};

export const site = {
  name: "Daniel Souza",
  role: "Motion Graphic Designer",
  yearsOfExperience: 30,
  available: true,
  intro: [
    "Transformo ideias em movimento. Com mais de 30 anos de experiência, crio identidades animadas, peças de motion design e narrativas que dão vida a marcas.",
    "Atuo da direção de arte à finalização, combinando design, animação e storytelling para entregar projetos que comunicam com impacto em qualquer formato.",
  ],
  marquee: [
    "Motion Design",
    "Direção de Arte",
    "Animação 2D",
    "Identidade Visual",
    "Edição",
    "Sound Design",
  ],
  projects: [
    { slug: "nataliza", title: "Nataliza Curitiba", tag: "Chamada de TV" },
    { slug: "arena-mundo-ric", title: "Arena Mundo RIC", tag: "Teaser animado" },
    { slug: "eloforma-3d", title: "Eloforma 3D", tag: "Comercial" },
    { slug: "a-fazenda", title: "A Fazenda 18", tag: "Chamada de TV" },
    { slug: "bg-esportes", title: "BG Esportes", tag: "Vinheta" },
    { slug: "setembro-amarelo", title: "Setembro Amarelo", tag: "Campanha" },
    { slug: "voce-e-o-chef", title: "Você é o Chef Profissionais", tag: "Chamada de TV" },
    { slug: "repaginando", title: "Repaginando Lar e Estilo", tag: "Chamada de TV" },
    { slug: "campanha-do-agasalho", title: "Campanha do Agasalho", tag: "Campanha social" },
    { slug: "industria-sustentavel", title: "Indústria Sustentável", tag: "Abertura de série" },
    { slug: "maringa-79-anos", title: "Maringá 79 anos", tag: "Abertura de série" },
    { slug: "profissoes-do-futuro", title: "Profissões do Futuro", tag: "Abertura de série" },
    { slug: "inverno", title: "Inverno", tag: "Vinheta de estação" },
    { slug: "verao", title: "Verão 2026", tag: "Vinheta de estação" },
    { slug: "condominio-bg", title: "Condomínio BG", tag: "Vinheta de quadro" },
  ] satisfies Project[],
  email: "7danielsouza@gmail.com",
  socials: [
    { label: "Instagram", href: "https://instagram.com/7danielsouza" },
    { label: "WhatsApp", href: "https://wa.me/5541988684606" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/daniel-film" },
  ],
};
