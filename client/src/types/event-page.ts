export type SectionType =
  | "hero"
  | "highlights"
  | "about"
  | "schedule"
  | "speakers"
  | "sponsors"
  | "venue"
  | "faq"
  | "contact"
  | "image";
export interface PageItem {
  title?: string;
  description?: string;
  label?: string;
  value?: string;
  name?: string;
  role?: string;
  company?: string;
  question?: string;
  answer?: string;
  imageUrl?: string;
}
export interface PageSection {
  id: string;
  type: SectionType;
  order: number;
  heading?: string;
  body?: string;
  imageUrl?: string;
  items?: PageItem[];
  cta?: { label: string; url: string };
}
export interface PageTheme {
  primaryColor: string;
  accentColor: string;
  fontFamily: "sans" | "serif" | "display";
}
export interface EventPageConfig {
  _id?: string;
  eventId: string;
  template: "editorial";
  theme: PageTheme;
  sections: PageSection[];
}
