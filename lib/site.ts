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
  email: "contato@oeditor.com.br",
  socials: [
    { label: "Instagram", href: "https://instagram.com/7danielsouza" },
    { label: "WhatsApp", href: "https://wa.me/5541988684606" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/daniel-film" },
  ],
};
