import { Nav } from "./_components/nav";
import { Hero } from "./_components/hero";
import { Primitives } from "./_components/primitives";
import { LiveAttestation } from "./_components/live-attestation";
import { Mandates } from "./_components/mandates";
import { ForWho } from "./_components/for-who";
import { Footer } from "./_components/footer";

export default function HomePage() {
  return (
    <main className="relative isolate overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[1100px] bg-radial" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-grid opacity-60" />
      <Nav />
      <Hero />
      <Primitives />
      <LiveAttestation />
      <Mandates />
      <ForWho />
      <Footer />
    </main>
  );
}
