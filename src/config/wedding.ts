/**
 * Wedding content configuration — Maher & Elara, London, 18 December 2026.
 *
 * ALL copy, dates, venues and photos here are EDITABLE DEMO CONTENT until the
 * couple supplies their own. Nothing here invents a partnership, price,
 * availability or travel time: hotels are named recommendations with links
 * only (no prices, no fake room-block codes), and the gallery uses clearly
 * replaceable demo photography (Unsplash) — never presented as the real couple.
 */

export const WEDDING = {
  couple: {
    partnerA: "Maher",
    partnerB: "Elara",
    monogram: "M&E",
    full: "Maher & Elara",
  },
  // Ceremony start, in the wedding timezone.
  dateISO: "2026-12-18T15:00:00",
  timezone: "Europe/London",
  dateLabel: "18 December 2026",
  city: "London, United Kingdom",
  tagline: "A celebration of love, life and forever.",
  venue: {
    name: "The Pearl Continental — Grand Ballroom",
    address: "London, United Kingdom",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=The+Pearl+Continental+London",
    description:
      "A grand ballroom in the heart of the city — high ceilings, soft daylight and room for everyone we love.",
  },
  events: [
    {
      id: "welcome-drinks",
      day: "Friday",
      date: "17 December 2026",
      startISO: "2026-12-17T19:00:00",
      endISO: "2026-12-17T21:00:00",
      name: "Welcome Drinks",
      venue: "The Pearl Continental — Terrace Bar",
      address: "London, United Kingdom",
      description:
        "An easy first evening. Drop in, meet the families and raise a glass to the weekend ahead.",
      dressCode: "Smart casual",
      indoor: true,
      accessibility: "Step-free access from the main entrance.",
    },
    {
      id: "ceremony",
      day: "Saturday",
      date: "18 December 2026",
      startISO: "2026-12-18T15:00:00",
      endISO: "2026-12-18T16:00:00",
      name: "The Ceremony",
      venue: "The Pearl Continental — Grand Ballroom",
      address: "London, United Kingdom",
      description:
        "Please arrive by 2:30pm. The ceremony begins promptly at 3:00pm and is unplugged — kindly keep phones away.",
      dressCode: "Black tie",
      indoor: true,
      accessibility: "Step-free access, hearing loop available on request.",
    },
    {
      id: "reception",
      day: "Saturday",
      date: "18 December 2026",
      startISO: "2026-12-18T18:00:00",
      endISO: "2026-12-18T23:30:00",
      name: "The Reception",
      venue: "The Pearl Continental — Grand Ballroom",
      address: "London, United Kingdom",
      description:
        "Dinner, speeches, our first dance and an evening of celebration. Carriages at 11:30pm.",
      dressCode: "Black tie",
      indoor: true,
      accessibility: "Step-free access throughout the evening.",
    },
    {
      id: "farewell-brunch",
      day: "Sunday",
      date: "19 December 2026",
      startISO: "2026-12-19T10:30:00",
      endISO: "2026-12-19T12:30:00",
      name: "Farewell Brunch",
      venue: "The Pearl Continental — Garden Restaurant",
      address: "London, United Kingdom",
      description:
        "One last slow morning together before everyone travels home. Drop in any time.",
      dressCode: "Smart casual",
      indoor: true,
      accessibility: "Step-free access from the main entrance.",
    },
  ],
  hotels: [
    {
      name: "The Savoy",
      address: "Strand, London WC2R 0EU",
      website: "https://www.thesavoylondon.com",
      note: "Classic riverside hotel, a short taxi ride from the venue.",
    },
    {
      name: "Claridge's",
      address: "Brook Street, London W1K 4HR",
      website: "https://www.claridges.co.uk",
      note: "Elegant Mayfair stay, close to the venue.",
    },
    {
      name: "The Connaught",
      address: "Carlos Place, London W1K 2AL",
      website: "https://www.the-connaught.co.uk",
      note: "Quiet Mayfair address with a much-loved bar.",
    },
  ],
  dressCode: {
    overall: "Black tie",
    guidance:
      "The ceremony and reception are black tie. Welcome drinks and the farewell brunch are smart casual.",
    palette: [
      { name: "Champagne", hex: "#B59A75" },
      { name: "Sage", hex: "#A3A894" },
      { name: "Ivory", hex: "#F8F6F1" },
      { name: "Espresso", hex: "#3B2A20" },
    ],
    avoid: "Please avoid white and ivory — reserved for the bride.",
    weather:
      "December in London is cold (typically 3–8°C). Evenings are outdoors only briefly — bring a warm coat.",
  },
  story: [
    {
      id: "how-we-met",
      year: "2019",
      title: "How We Met",
      text: "A mutual friend, a crowded room, and a conversation that refused to end. We talked until the lights came up — and we have barely stopped talking since.",
      image: "photo-1519741497674-611481863552",
    },
    {
      id: "first-date",
      year: "2019",
      title: "The First Date",
      text: "Coffee that turned into dinner that turned into a walk along the river. Neither of us wanted the evening to end.",
      image: "photo-1511285560929-80b456fea0bc",
    },
    {
      id: "adventures",
      year: "2021",
      title: "The Adventures",
      text: "Three cities, two missed flights and one very patient border officer later, we knew we could handle anything together.",
      image: "photo-1522673607200-164d1b6ce486",
    },
    {
      id: "proposal",
      year: "2025",
      title: "The Proposal",
      text: "On a quiet evening at home — no audience, no performance — just a question, a ring, and a yes before the sentence was finished.",
      image: "photo-1465495976277-4387d4b0b4c6",
    },
    {
      id: "next-chapter",
      year: "2026",
      title: "The Next Chapter",
      text: "Now we get to say it in front of everyone we love. London, December, all of you — that is the whole plan.",
      image: "photo-1520854221256-17451cc331bf",
    },
  ],
  party: [
    {
      name: "Aisha Rahman",
      role: "Maid of Honour",
      intro: "Elara's sister and keeper of every secret since childhood.",
      image: "photo-1494790108377-be9c29b29330",
      demo: true,
    },
    {
      name: "Omar Khan",
      role: "Best Man",
      intro: "Maher's oldest friend — the one who introduced us.",
      image: "photo-1507003211169-0a1dd7228f2d",
      demo: true,
    },
  ],
  gallery: [
    { id: "photo-1519741497674-611481863552", caption: "The two of us", alt: "Couple holding hands at their wedding" },
    { id: "photo-1511285560929-80b456fea0bc", caption: "Just married", alt: "Newly married couple walking together" },
    { id: "photo-1465495976277-4387d4b0b4c6", caption: "The rings", alt: "Wedding rings close up" },
    { id: "photo-1522673607200-164d1b6ce486", caption: "Together", alt: "Couple embracing outdoors" },
    { id: "photo-1520854221256-17451cc331bf", caption: "The bride", alt: "Bride in a white dress" },
    { id: "photo-1532712938310-34cb3982ef74", caption: "The venue", alt: "Elegant wedding venue interior" },
    { id: "photo-1519225421980-715cb0215aed", caption: "The table", alt: "Wedding reception table setting" },
    { id: "photo-1469371670807-013ccf25f16a", caption: "The evening", alt: "Reception celebration with lights" },
  ],
  faqs: [
    {
      category: "General",
      q: "What time should we arrive?",
      a: "Please arrive by 2:30pm for a 3:00pm ceremony start. Doors open at 2:00pm.",
    },
    {
      category: "General",
      q: "Can I bring a plus-one?",
      a: "Plus-ones are by invitation only — your invitation states exactly who is invited. If you are unsure, please ask us.",
    },
    {
      category: "General",
      q: "Are children invited?",
      a: "We love your little ones, but the ceremony and reception are adults-only. Babes in arms are welcome — please let us know in your RSVP.",
    },
    {
      category: "Travel",
      q: "Where should we stay?",
      a: "We recommend the hotels listed in the Travel section — all within a short taxi ride of the venue. No prices are guaranteed; please book early.",
    },
    {
      category: "Travel",
      q: "Is parking available?",
      a: "The venue has limited valet parking. We recommend public transport or a taxi — the nearest Tube station is a five-minute walk.",
    },
    {
      category: "Food",
      q: "Can dietary requirements be accommodated?",
      a: "Yes — please note every dietary requirement and allergy in your RSVP and the kitchen will take care of it.",
    },
    {
      category: "Dress code",
      q: "What should I wear?",
      a: "Black tie for the ceremony and reception; smart casual for welcome drinks and the farewell brunch. December in London is cold — bring a warm coat.",
    },
    {
      category: "Accessibility",
      q: "Is the venue wheelchair accessible?",
      a: "Yes — step-free access throughout, with an accessible toilet on the ground floor. Tell us in your RSVP if you need anything arranged.",
    },
  ],
  registry: {
    message:
      "Your presence is the greatest gift. If you would like to contribute to our honeymoon, you will find the link below — entirely optional.",
    links: [] as { label: string; url: string }[],
    honeymoonFundUrl: "",
  },
  contact: {
    coupleEmail: "hello@maherandelara.example",
    planner: { name: "Wedding planner", email: "", phone: "" },
    coordinator: { name: "Day-of coordinator", email: "", phone: "" },
  },
} as const;

export const SECTION_ORDER = [
  "hero",
  "saveTheDate",
  "story",
  "weekend",
  "venue",
  "travel",
  "dressCode",
  "party",
  "registry",
  "gallery",
  "faq",
  "rsvp",
  "contact",
] as const;

export const UNSPLASH = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;
