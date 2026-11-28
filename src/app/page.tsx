import type { CSSProperties } from "react";
import { ACTIVE_THEME, THEMES, getTheme } from "@/config/themes";
import type { ThemeId } from "@/types";
import { SECTION_ORDER } from "@/config/wedding";
import Navigation from "@/components/layout/Navigation";
import ThemePicker from "@/components/layout/ThemePicker";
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

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ theme?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.theme) ? params.theme[0] : params.theme;
  const themeId: ThemeId =
    raw && raw in THEMES ? (raw as ThemeId) : ACTIVE_THEME.id;
  const t = getTheme(themeId);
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
      <ThemePicker currentId={t.id} />
    </div>
  );
}
