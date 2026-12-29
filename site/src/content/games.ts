import type { Locale } from "@/i18n/config";

// The games on the studio page, in the order they hang. A game joins the page by joining this list.
// Overserved's facts come from its case study (content/cases/overserved.json), Touching Echoes' from
// its own site and press kit (https://touchingechoes.lumiverse.hr/press/).
type Text = Record<Locale, string>;

export type Game = {
  id: string;
  name: string;
  kind: Text;
  summary: Text;
  video: { src: string; poster: string; width: number; height: number; alt: Text };
  // The one thing we want people to do: play it, or see it if it isn't out yet.
  action: { label: Text; href: string };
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
      width: 1280,
      height: 800,
      alt: {
        en: "Overserved being played: users walk an isometric path through a city while towers serve them",
        hr: "Snimka igranja Overserveda: korisnici hodaju izometrijskom stazom kroz grad dok ih tornjevi uslužuju",
      },
    },
    action: { label: { en: "Play Overserved free", hr: "Zaigrajte Overserved besplatno" }, href: "https://overserved.lumiverse.hr/play/" },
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
  {
    id: "touching-echoes",
    name: "Touching Echoes",
    kind: { en: "Story game · coming to Steam for Windows and Mac", hr: "Igra s pričom · stiže na Steam za Windows i Mac" },
    summary: {
      en: "Under the Antarctic ice stands a gate that nobody can explain. It opens onto eighteen worlds, and people there have waited a long time for somebody to answer. Lead a small team, mend what’s broken with your own hands and bring everybody home.",
      hr: "Pod ledom Antarktike stoje vrata koja nitko ne zna objasniti. Vode u osamnaest svjetova, a ljudi ondje dugo čekaju da se netko javi. Predvodite mali tim, vlastitim rukama popravite što je pokvareno i sve vratite kući. Igra je na engleskom.",
    },
    video: {
      src: "/work/touching-echoes/clip.mp4",
      poster: "/work/touching-echoes/clip.webp",
      width: 1280,
      height: 720,
      alt: {
        en: "Touching Echoes being played: the gate opens, a team crosses two worlds, then a school is lifted to safety, a wing is mended and a flyer is guided home",
        hr: "Snimka igranja igre Touching Echoes: vrata se otvaraju, tim prolazi kroz dva svijeta, zatim spašava školu, popravlja krilo i navodi letača kući",
      },
    },
    action: { label: { en: "See Touching Echoes", hr: "Pogledajte Touching Echoes" }, href: "https://touchingechoes.lumiverse.hr/" },
    links: [
      { label: { en: "Read the journal", hr: "Pročitajte dnevnik" }, href: "https://touchingechoes.lumiverse.hr/journal/", external: true },
      { label: { en: "Press kit", hr: "Materijali za medije" }, href: "https://touchingechoes.lumiverse.hr/press/", external: true },
    ],
    facts: [
      { value: "18", label: { en: "worlds beyond the gate", hr: "svjetova iza vrata" } },
      { value: "46", label: { en: "missions, twelve of them the main story", hr: "misija, od toga dvanaest u glavnoj priči" } },
      { value: "3", label: { en: "missions free in the demo, on its way to Steam", hr: "besplatne misije u demoverziji koja stiže na Steam" } },
    ],
    stills: [
      {
        src: "/work/touching-echoes/choice.webp",
        width: 1920,
        height: 1080,
        alt: { en: "A conversation beside a stranded train, with two choices: fill the cups or wash the wheel", hr: "Razgovor kraj zaglavljenog vlaka i dva izbora: napuniti šalice ili oprati kotač" },
        caption: { en: "One can of water left. Neither answer is wrong, but people remember it.", hr: "Ostao je samo jedan kanister vode. Nijedan odgovor nije pogrešan, ali ljudi ga pamte." },
      },
      {
        src: "/work/touching-echoes/school-lift.webp",
        width: 1920,
        height: 1080,
        alt: { en: "Six small winged pupils sit on a hanging plank in a forest", hr: "Šest malih krilatih učenika sjedi na visećoj dasci u šumi" },
        caption: { en: "Every mission has something to mend, move or work out. Here, a school has to balance.", hr: "Svaka misija traži da nešto popravite, pomaknete ili odgonetnete. Ovdje školu treba uravnotežiti." },
      },
    ],
  },
];
