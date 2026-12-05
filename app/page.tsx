import { Hero } from "@/components/home/hero";
import { NumbersBand } from "@/components/home/numbers-band";
import { Record } from "@/components/home/record";
import { Statement } from "@/components/home/statement";
import { WorkIndex } from "@/components/home/work-index";
import { SiteFooter } from "@/components/site-footer";

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <NumbersBand />
        <WorkIndex />
        <Statement />
        <Record />
      </main>
      <SiteFooter id="contact" />
    </>
  );
}
