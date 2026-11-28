export type ThemeId =
  | "european-editorial"
  | "mediterranean"
  | "black-tie"
  | "modern-garden"
  | "swiss-minimal"
  | "french-chateau"
  | "coastal"
  | "editorial-romance"
  | "cultural"
  | "monochrome";

export interface ThemeTokens {
  paper: string;
  paperDeep: string;
  ink: string;
  muted: string;
  champagne: string;
  sage: string;
  dark: string;
  white: string;
  line: string;
}

export interface Theme {
  id: ThemeId;
  name: string;
  description: string;
  tokens: ThemeTokens;
  fonts: { display: string; body: string; mono: string };
  buttonStyle: "solid" | "outline";
  navStyle: "transparent-to-paper" | "solid";
  sectionBackgrounds: string[];
  imageTreatment: string;
  animationPreset: "editorial" | "minimal" | "dramatic";
  decorative: string;
}

export interface WeddingEvent {
  id: string;
  day: string;
  date: string;
  startISO: string;
  endISO: string;
  name: string;
  venue: string;
  address: string;
  description: string;
  dressCode: string;
  indoor: boolean;
  accessibility: string;
}

export interface Hotel {
  name: string;
  address: string;
  website: string;
  note: string;
}

export interface FaqItem {
  category: string;
  q: string;
  a: string;
}

export interface PartyMember {
  name: string;
  role: string;
  intro: string;
  image: string;
  demo?: boolean;
}

export interface RsvpPayload {
  code: string;
  name: string;
  email: string;
  attending: "yes" | "no";
  events: string[];
  guests: number;
  plusOneName?: string;
  meal?: string;
  dietary?: string;
  allergies?: string;
  accessibility?: string;
  songRequest?: string;
  message?: string;
}

export interface Guest {
  id: string;
  code: string;
  name: string;
  email?: string;
  partySize: number;
  attending?: "yes" | "no" | null;
  events?: string[];
  meal?: string;
  dietary?: string;
  allergies?: string;
  accessibility?: string;
  message?: string;
  updatedAt?: string;
}
