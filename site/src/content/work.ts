import type { Locale } from "@/i18n/config";

// Every fact here comes from a live case study (the legacy pages at the same slugs).
type Text = Record<Locale, string>;

export type Flagship = {
  id: "moj-kolega" | "bridj" | "air-laser" | "country-guides" | "mojkraj" | "overserved";
  slug: string;
  name: string;
  /** A product with a site in both languages shows each reader their own. */
  image: string | Text;
  alt: Text;
  kind: Text;
  stat: { value: string; unit: Text };
  summary: Text;
};

export const imageFor = (image: string | Text, lang: Locale) => (typeof image === "string" ? image : image[lang]);

export const flagships: Flagship[] = [
  {
    id: "mojkraj",
    slug: "mojkraj",
    name: "MOJ KRAJ.",
    image: { en: "/work/en-mojkraj-home.jpg", hr: "/work/mojkraj-home.jpg" },
    alt: {
      en: "MOJ KRAJ.'s national front page: a calm, content-first news layout",
      hr: "Naslovnica MOJ KRAJ.-a: miran raspored vijesti u kojem je sadržaj na prvom mjestu",
    },
    kind: { en: "AI newsroom · our product", hr: "AI redakcija · naš proizvod" },
    stat: { value: "23", unit: { en: "checks and steps from wire to front page", hr: "provjere i koraka od izvora do naslovnice" } },
    summary: {
      en: "A Croatian news portal run as a public experiment: every article written fresh from cited sources, claims checked against the source before it publishes, and news from the towns big media left behind.",
      hr: "Hrvatski news portal vođen kao javni eksperiment: svaki članak napisan iznova iz citiranih izvora, tvrdnje provjerene prema izvoru prije objave, uz vijesti iz mjesta koja su veliki mediji napustili.",
    },
  },
  {
    id: "moj-kolega",
    slug: "moj-kolega",
    name: "Moj Kolega",
    image: { en: "/work/mojkolega-card.jpg", hr: "/work/hr-mojkolega-card.jpg" },
    alt: {
      en: "Moj Kolega's homepage: your webshop gets a colleague who doesn't go home",
      hr: "Naslovnica Mojeg Kolege: Vaš webshop dobiva kolegu koji ne ide doma",
    },
    kind: { en: "AI employee · our product", hr: "AI zaposlenik · naš proizvod" },
    stat: { value: "24/7", unit: { en: "on shift", hr: "na smjeni" } },
    summary: {
      en: "A managed AI employee for your webshop. It answers customers, recommends from your catalogue, captures leads and escalates to your team. We set it up and improve it every month.",
      hr: "AI zaposlenik za Vaš webshop. Odgovara kupcima, preporučuje iz Vašeg kataloga, prikuplja upite i prosljeđuje ih Vašem timu. Mi ga postavljamo i svaki mjesec poboljšavamo.",
    },
  },
  {
    id: "bridj",
    slug: "bridj",
    name: "Bridj",
    image: "/work/bridj-card.jpg",
    alt: {
      en: "An example insight on Bridj's site: onboarding handoffs putting new customers at risk, with the evidence beside it",
      hr: "Primjer uvida na stranici Bridja: predaja pri uvođenju ugrožava nove klijente, uz dokaze sa strane",
    },
    kind: { en: "Embedded tech lead · UK", hr: "Tech lead u timu klijenta · UK" },
    stat: { value: "17", unit: { en: "services, every release signed off", hr: "servisa, svako izdanje s našim potpisom" } },
    summary: {
      en: "Embedded tech lead for a UK intelligence platform since August 2025: a 17-service system with an AI agent layer, multi-cloud infrastructure, and the final sign-off on every release.",
      hr: "Ugrađeni tech lead britanske platforme za poslovnu inteligenciju od kolovoza 2025.: sustav od 17 servisa sa slojem AI agenata, multi-cloud infrastrukturom i završnom riječju na svakom izdanju.",
    },
  },
  {
    id: "air-laser",
    slug: "air-laser",
    name: "Air-laser",
    image: "/work/air-laser/airlaser-image.jpg",
    alt: {
      en: "The simulated Air-laser image in 3D: a sphere inside a cube, drawn with 720 points of light",
      hr: "Simulirana Air-laser slika u 3D-u: kugla u kocki, nacrtana sa 720 točaka svjetla",
    },
    kind: { en: "Independent physics research", hr: "Neovisno istraživanje iz fizike" },
    stat: { value: "49", unit: { en: "pages, computed not built", hr: "stranica, izračunato, ne izgrađeno" } },
    summary: {
      en: "A physics design study for an image that floats in mid-air, computed end to end by a dozen open-source simulators driven by one AI agent loop. The one result that failed its cross-check was retracted.",
      hr: "Studija fizike za sliku koja lebdi u zraku, izračunata od početka do kraja s desetak open-source simulatora koje vodi jedna petlja AI agenata. Jedini rezultat koji nije prošao provjeru povučen je.",
    },
  },
  {
    id: "country-guides",
    slug: "country-guides",
    name: "Country Guides",
    image: "/work/countryguides-1.jpg",
    alt: {
      en: "One of the Country Guides travel sites: a destination page with photos and an itinerary",
      hr: "Jedan od putnih vodiča Country Guides: stranica odredišta s fotografijama i planom puta",
    },
    kind: { en: "AI content platform · our product", hr: "AI platforma za sadržaj · naš proizvod" },
    stat: { value: "14", unit: { en: "travel guide sites on one codebase", hr: "putnih vodiča na jednoj bazi koda" } },
    summary: {
      en: "Fourteen branded travel guides, from Croatia and Italy to Morocco, Canada, Colorado and Oregon, with an AI pipeline that researches and writes every destination: 6,000+ attractions so far.",
      hr: "Četrnaest brendiranih putnih vodiča, od Hrvatske i Italije do Maroka, Kanade, Colorada i Oregona, s AI pipelineom koji istražuje i piše svako odredište: dosad više od 6.000 znamenitosti.",
    },
  },
  {
    id: "overserved",
    slug: "overserved",
    name: "Overserved",
    image: "/work/overserved-landing.jpg",
    alt: {
      en: "Overserved's title screen: a satirical tower defence game about serving users",
      hr: "Naslovni ekran Overserveda: satirična tower defense igra o usluživanju korisnika",
    },
    kind: { en: "AI-built game · our project", hr: "Igra izrađena uz AI · naš projekt" },
    stat: { value: "140", unit: { en: "levels, built in about three weeks", hr: "razina, izrađeno u otprilike tri tjedna" } },
    summary: {
      en: "A satirical AI-themed tower defence where you serve users instead of shooting them: seven markets and 600+ generated art assets, as an honest test of how far AI-assisted development goes.",
      hr: "Satirični tower defense na temu AI-ja u kojem korisnike uslužujete, a ne gađate: sedam tržišta i više od 600 generiranih grafika, kao iskren test dokle razvoj uz AI zaista stiže.",
    },
  },
];

export type WorkItem = {
  slug: string;
  name: string;
  image: string | Text;
  kind: Text;
  fact: Text;
};

// The rest of the work, newest strengths first; one hard fact each.
export const workIndex: WorkItem[] = [
  {
    slug: "lider-translations",
    name: "Lider Translations",
    image: "/work/lidertranslations-1.jpg",
    kind: { en: "AI translation", hr: "AI prevođenje" },
    fact: { en: "1 newsroom, 10 languages, ~1.4M articles", hr: "1 redakcija, 10 jezika, ~1,4 mil. članaka" },
  },
  {
    slug: "tvrtko",
    name: "Tvrtko.ai",
    image: "/work/tvrtko-card.jpg",
    kind: { en: "Business intelligence · our product", hr: "Poslovna inteligencija · naš proizvod" },
    fact: { en: "180,000+ Croatian companies", hr: "180.000+ hrvatskih tvrtki" },
  },
  {
    slug: "titlomat",
    name: "Titlomat",
    image: { en: "/work/en-titlomat-1.jpg", hr: "/work/titlomat-1.jpg" },
    kind: { en: "YouTube subtitles · our product", hr: "YouTube titlovi · naš proizvod" },
    fact: { en: "Croatian and English subtitles, automatically", hr: "Hrvatski i engleski titlovi, automatski" },
  },
  {
    slug: "barcoder",
    name: "Barcoder",
    image: "/work/barcoder-landing.jpg",
    kind: { en: "Reference platform", hr: "Referentna platforma" },
    fact: { en: "492 standards across 198 countries", hr: "492 standarda iz 198 zemalja" },
  },
  {
    slug: "aimito",
    name: "The Aimito",
    image: "/work/aimito-landing.jpg",
    kind: { en: "Commerce & content engine", hr: "Trgovina i pogon za sadržaj" },
    fact: { en: "889 original designs, searchable by feeling", hr: "889 originalnih dizajna, pretraživih po dojmu" },
  },
  {
    slug: "pitaj-lider",
    name: "Pitaj Lider",
    image: "/work/pitaj-lider-ai-assistant.jpg",
    kind: { en: "AI assistant", hr: "AI asistent" },
    fact: { en: "200,000+ articles, asked in plain language", hr: "200.000+ članaka, pitanja prirodnim jezikom" },
  },
  {
    slug: "lider-pdf-archive",
    name: "Lider Digital Archive",
    image: "/work/0017_014.jpg",
    kind: { en: "Document AI", hr: "AI za dokumente" },
    fact: { en: "50,000+ articles out of scanned PDFs", hr: "50.000+ članaka iz skeniranih PDF-ova" },
  },
  {
    slug: "army-adria",
    name: "ARMY Adria",
    image: "/work/armyadria-1.jpg",
    kind: { en: "Community platform", hr: "Platforma zajednice" },
    fact: { en: "Built by one fan with no code background, in two weeks", hr: "Izradila jedna obožavateljica bez programiranja, u dva tjedna" },
  },
];

// Six more on the homepage, under the three large exhibits: a picture, a name and one line.
export const alsoOnHome: { slug: string; name: string; image: string | Text; line: Text }[] = [
  {
    slug: "titlomat",
    name: "Titlomat",
    image: { en: "/work/en-titlomat-1.jpg", hr: "/work/titlomat-1.jpg" },
    line: { en: "Croatian and English subtitles for YouTube, automatically", hr: "Hrvatski i engleski titlovi za YouTube, automatski" },
  },
  {
    slug: "tvrtko",
    name: "Tvrtko.ai",
    image: "/work/tvrtko-card.jpg",
    line: { en: "Data on 180,000+ Croatian companies, updated daily", hr: "Podaci o više od 180.000 hrvatskih tvrtki, ažurirani svaki dan" },
  },
  {
    slug: "lider-translations",
    name: "Lider Translations",
    image: "/work/lider-translations/lidertranslations-4.jpg",
    line: { en: "One business newsroom, published in 10 languages", hr: "Jedna poslovna redakcija, objavljena na 10 jezika" },
  },
  {
    slug: "country-guides",
    name: "Country Guides",
    image: "/work/countryguides-1.jpg",
    line: { en: "14 travel guides on one codebase", hr: "14 putnih vodiča na jednoj bazi koda" },
  },
  {
    slug: "overserved",
    name: "Overserved",
    image: "/work/overserved-card.jpg",
    line: { en: "A free browser game with 140 levels", hr: "Besplatna igra u pregledniku sa 140 razina" },
  },
  {
    slug: "barcoder",
    name: "Barcoder",
    image: "/work/barcoder-landing.jpg",
    line: { en: "492 QR and barcode standards across 198 countries", hr: "492 standarda za QR i barkodove iz 198 zemalja" },
  },
];
