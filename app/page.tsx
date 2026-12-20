import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Marquee } from "@/components/marquee";
import { Gallery } from "@/components/gallery";
import { ChurchSection } from "@/components/church-section";
import { ClientsSection } from "@/components/clients-section";
import { MotionflixSection } from "@/components/motionflix-section";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <Hero />
        <Marquee />
        <Gallery />
        <ChurchSection />
        <ClientsSection />
        <MotionflixSection />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
