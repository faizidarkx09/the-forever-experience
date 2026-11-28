import type { CSSProperties } from "react";
import { ACTIVE_THEME } from "@/config/themes";
import { SECTION_ORDER } from "@/config/wedding";
import Navigation from "@/components/layout/Navigation";
import Hero from "@/components/hero/Hero";
import SaveTheDate from "@/components/countdown/SaveTheDate";
import OurStory from "@/components/story/OurStory";
import Weekend from "@/components/events/Weekend";
import Venue from "@/components/venue/Venue";
import Travel from "@/components/travel/Travel";
import DressCode from "@/components/dress-code/DressCode";
import WeddingParty from "@/components/wedding-party/WeddingParty";
import Registry from "@/components/registry/Registry";
import Gallery from "@/components/gallery/Gallery";
import Faq from "@/components/faq/Faq";
import Rsvp from "@/components/rsvp/Rsvp";
import Contact from "@/components/contact/Contact";
import Footer from "@/components/footer/Footer";

const REGISTRY: Record<string, React.ComponentType> = {
  hero: Hero,
  saveTheDate: SaveTheDate,
  story: OurStory,
  weekend: Weekend,
  venue: Venue,
  travel: Travel,
  dressCode: DressCode,
  party: WeddingParty,
  registry: Registry,
  gallery: Gallery,
  faq: Faq,
  rsvp: Rsvp,
  contact: Contact,
};

export default function Home() {
  const t = ACTIVE_THEME;
  return (
    <div style={t.vars as CSSProperties} className="min-h-screen bg-paper text-ink">
      <Navigation />
      <main>
        {SECTION_ORDER.map((key) => {
          const Section = REGISTRY[key];
          if (!Section) return null;
          return <Section key={key} />;
        })}
      </main>
      <Footer />
    </div>
  );
}
