import type { Locale } from "@/i18n/config";

// The games on the studio page, in the order they hang. A game joins the page by joining this list.
// Overserved's facts come from its case study (content/cases/overserved.json).
type Text = Record<Locale, string>;

export type Game = {
  id: string;
  name: string;
  kind: Text;
  summary: Text;
  video: { src: string; poster: string; alt: Text };
  // The first action is the one we want people to take: play it.
  play?: { label: Text; href: string };
  links: { label: Text; href: string; external?: boolean }[];
  facts: { value: string; label: Text }[];
  stills: { src: string; width: number; height: number; alt: Text; caption: Text }[];
};

export const games: Game[] = [
  {
    id: "overserved",
    name: "Overserved",
    kind: { en: "Tower defence · free, in your browser", hr: "Tower defense · besplatno, u pregledniku" },
    summary: {
      en: "You run an AI company, and you don’t shoot users, you serve them. Place your chatbots and workflows along the path, and keep everyone happy before they reach the exit and churn. Each market wants something different: Europe cares about privacy, China censors cheap answers.",
      hr: "Vodite AI tvrtku, a korisnike ne gađate, nego uslužujete. Rasporedite chatbote i procese uz stazu i zadovoljite sve prije nego što stignu do izlaza i odu. Svako tržište traži nešto drugo: Europi je važna privatnost, Kina cenzurira jeftine odgovore. Igra je na engleskom.",
    },
    video: {
      src: "/packages/evidence/overserved-play.mp4",
      poster: "/packages/evidence/overserved-play.webp",
      alt: {
        en: "Overserved being played: users walk an isometric path through a city while towers serve them",
        hr: "Snimka igranja Overserveda: korisnici hodaju izometrijskom stazom kroz grad dok ih tornjevi uslužuju",
      },
    },
    play: { label: { en: "Play Overserved free", hr: "Zaigrajte Overserved besplatno" }, href: "https://overserved.lumiverse.hr/play/" },
    links: [
      { label: { en: "How we made it", hr: "Kako smo je napravili" }, href: "/overserved" },
      { label: { en: "Read the devlog", hr: "Pročitajte devlog" }, href: "https://overserved.lumiverse.hr/devlog/", external: true },
    ],
    facts: [
      { value: "7", label: { en: "worlds, each with its own rules", hr: "svjetova, svaki sa svojim pravilima" } },
      { value: "140", label: { en: "levels, no two paths alike", hr: "razina, nijedna staza nije ista" } },
      { value: "3", label: { en: "weeks from empty repo to playable game", hr: "tjedna od praznog repozitorija do igre" } },
    ],
    stills: [
      {
        src: "/work/overserved/overserved-2.jpg",
        width: 1440,
        height: 900,
        alt: { en: "The campaign screen: USA, Europe, China, Africa and Earth, plus two bonus worlds", hr: "Ekran kampanje: SAD, Europa, Kina, Afrika i Zemlja te dva bonus svijeta" },
        caption: { en: "Pick a market. The lens changes what a good answer is worth.", hr: "Odaberite tržište. Svako drukčije vrednuje dobar odgovor." },
      },
      {
        src: "/work/overserved/overserved-3.jpg",
        width: 1440,
        height: 900,
        alt: { en: "A story panel: a glowing server rack in front of a world map", hr: "Kadar priče: osvijetljeni poslužiteljski ormar ispred karte svijeta" },
        caption: { en: "The story starts with a one-sentence pitch.", hr: "Priča počinje idejom u jednoj rečenici." },
      },
    ],
  },
];
