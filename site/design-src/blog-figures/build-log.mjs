// Figures and covers for the build-log posts that had none (EN + HR). Every number is copied from
// the post it illustrates. Each figure is drawn twice: a 760px desktop layout and a 380px phone
// layout, served with <picture>. Covers (1200x630) carry no prose, so one serves both languages;
// they are the post's share image and its picture on the blog index.
//
//   node design-src/blog-figures/build-log.mjs [name filter]  ->  public/blog/<slug>/*.webp, public/og/blog/<slug>.jpg
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const sharp = require("sharp");

const ROOT = path.resolve(import.meta.dirname, "../..");
const only = process.argv[2] ?? "";

// The site's palette (globals.css). Basswood marks what the figure is about; coral is only ever a person.
const C = { bg: "#0c0c10", box: "#15161b", edge: "rgba(255,255,255,0.16)", grid: "rgba(255,255,255,0.08)", text: "#f7f7f6", soft: "#cacaca", muted: "#8f8e8b", off: "#34353b", wood: "#c9a57a" };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const num = (v, lang, d) => (lang === "hr" ? v.toFixed(d).replace(".", ",") : v.toFixed(d));

function text(x, y, s, { size = 14, fill = C.text, anchor = "start", weight = 400, label = false } = {}) {
  const fam = label ? "'Barlow Condensed'" : "'Golos Text'";
  return `<text x="${x}" y="${y}" font-family="${fam}, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${label ? ' font-style="italic"' : ""}>${esc(s)}</text>`;
}
const line = (x1, y1, x2, y2, stroke = C.grid, w = 1, dash = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
const rect = (x, y, w, h, fill, stroke = "none", sw = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
function box(x, y, w, h, lines, accent = false) {
  const top = y + h / 2 - ((lines.length - 1) * 20) / 2 + 5;
  return rect(x, y, w, h, C.box, accent ? C.wood : C.edge, accent ? 1.5 : 1) + lines.map((l, i) => text(x + w / 2, top + i * 20, l, { anchor: "middle", size: i ? 13.5 : 15, weight: i ? 400 : 600, fill: i ? C.soft : accent ? C.wood : C.text })).join("");
}
function arrow(pts, color = C.muted, dash = "") {
  const [a, b] = pts.slice(-2), g = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = (t) => `${b[0] - 9 * Math.cos(g + t)},${b[1] - 9 * Math.sin(g + t)}`;
  return `<path d="M${pts.map((p) => p.join(",")).join(" L")}" fill="none" stroke="${color}" stroke-width="1.5"${dash ? ` stroke-dasharray="${dash}"` : ""}/><path d="M${h(0.45)} L${b.join(",")} L${h(-0.45)}" fill="none" stroke="${color}" stroke-width="1.5"/>`;
}
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

// ---------------------------------------------------------------- a judge that mostly agrees
function crossings(lang, narrow) {
  const t = {
    en: { groups: [["Easy cases", "the 35B scored 71 or higher", 4, "4 of 20 changed sides"], ["Borderline cases", "the 35B held back at 65–68", 15, "15 of 20 would have published"]], on: "changed sides with the 4B as judge", off: "same decision" },
    hr: { groups: [["Laki slučajevi", "35B im je dao 71 ili više", 4, "4 od 20 prešla su granicu"], ["Granični slučajevi", "35B ih je zadržao na 65–68", 15, "15 od 20 bilo bi objavljeno"]], on: "4B kao sudac promijenio bi odluku", off: "ista odluka" },
  }[lang];
  const pw = narrow ? 380 : 340, step = pw / 10, sq = step - 6, ph = 188;
  let s = "";
  t.groups.forEach(([name, sub, n, res], g) => {
    const ox = narrow ? 0 : g * 420, oy = narrow ? g * (ph + 34) : 0;
    s += text(ox, oy + 18, name, { size: 18, weight: 700 }) + text(ox, oy + 40, sub, { size: 13.5, fill: C.soft });
    for (let i = 0; i < 20; i++) s += rect(ox + (i % 10) * step, oy + 58 + Math.floor(i / 10) * step, sq, sq, i < n ? C.wood : C.off);
    s += text(ox, oy + 58 + 2 * step + 26, res, { size: 16, weight: 600 });
  });
  const ly = narrow ? 2 * ph + 58 : ph + 24, H = narrow ? ly + 34 : ly + 10;
  s += rect(0, ly - 11, 12, 12, C.wood) + text(20, ly, t.on, { size: 13, fill: C.soft });
  const lx = narrow ? 0 : 420, l2 = narrow ? ly + 24 : ly;
  s += rect(lx, l2 - 11, 12, 12, C.off) + text(lx + 20, l2, t.off, { size: 13, fill: C.soft });
  return svg(narrow ? 380 : 760, H, s);
}
function kicker(lang, narrow) {
  const t = {
    en: { rows: [["35B, reasoning on", 57, 103, "57–103 s", "empty 2 of 3"], ["35B, reasoning off", 0.9, 54, "0.9–54 s", "correct"], ["4B, reasoning off", 0.3, 0.6, "0.3–0.6 s", "identical answers"]], x: "Time per kicker, seconds (log scale)" },
    hr: { rows: [["35B, reasoning uključen", 57, 103, "57–103 s", "prazno u 2 od 3"], ["35B, reasoning isključen", 0.9, 54, "0,9–54 s", "točno"], ["4B, reasoning isključen", 0.3, 0.6, "0,3–0,6 s", "isti odgovori"]], x: "Vrijeme po kickeru, u sekundama (log skala)" },
  }[lang];
  const W = narrow ? 380 : 760, L = narrow ? 6 : 200, R = narrow ? 374 : 600, rh = narrow ? 76 : 56, B = 3 * rh + 6;
  const X = (v) => L + ((Math.log10(v) + 1) / 3.2) * (R - L);
  let s = "";
  for (const v of [0.1, 1, 10, 100]) s += line(X(v), narrow ? 26 : 4, X(v), B) + text(X(v), B + 20, num(v, lang, v < 1 ? 1 : 0), { anchor: v === 0.1 && narrow ? "start" : "middle", size: 12, fill: C.muted });
  t.rows.forEach(([name, lo, hi, range, res], i) => {
    const y = i * rh + (narrow ? 48 : 30), c = i === 2 ? C.wood : C.muted;
    s += rect(X(lo), y - 7, X(hi) - X(lo), 14, c);
    if (narrow) s += rect(0, y - 34, 380, 20, C.bg) + text(0, y - 18, name, { size: 14, weight: 600 }) + text(380, y - 18, `${range} · ${res}`, { size: 13, fill: C.soft, anchor: "end" });
    else s += text(0, y + 5, name, { size: 14, weight: 600 }) + text(W, y - 3, range, { size: 14, anchor: "end" }) + text(W, y + 15, res, { size: 13, fill: C.soft, anchor: "end" });
  });
  return svg(W, B + 52, s + text((L + R) / 2, B + 46, t.x, { anchor: "middle", size: 12.5, fill: C.soft }));
}

// ---------------------------------------------------------------- every obvious fix
const FIXES = [["No fix", "Bez popravka", 12.48], ["Detect the language itself", "Samostalno prepoznavanje jezika", 12.48], ["Prompt: Croatian topic words", "Prompt: hrvatske riječi uz temu", 16.79], ["Prompt: the episode's English terms", "Prompt: engleski pojmovi iz epizode", 17.93], ["The faster turbo model", "Brži model turbo", 28.12]];
function fixes(lang, narrow) {
  const t = { en: { bar: "Ship limit: 5%", x: "Word error rate on the tech podcast, % (lower is better)" }, hr: { bar: "Granica za puštanje u rad: 5%", x: "Stopa pogrešaka (WER) na tech podcastu, % (niže je bolje)" } }[lang];
  const W = narrow ? 380 : 760, L = narrow ? 0 : 262, R = narrow ? 320 : 700, rh = narrow ? 54 : 42, T = 28, B = T + 5 * rh;
  const X = (v) => L + (v / 30) * (R - L);
  let s = "";
  FIXES.forEach(([en, hr, v], i) => {
    const y = T + i * rh + (narrow ? 26 : 10), name = lang === "hr" ? hr : en;
    s += narrow ? text(0, y - 7, name, { size: 13.5 }) : text(0, y + 16, name, { size: 14 });
    s += rect(L, y, X(v) - L, 22, i ? C.muted : C.wood) + text(X(v) + 9, y + 16, `${num(v, lang, 2)}%`, { size: 14, weight: 600 });
  });
  // On phones the names sit between the bars, so the limit is drawn on each bar only.
  s += narrow ? FIXES.map((_, i) => line(X(5), T + i * rh + 23, X(5), T + i * rh + 51, C.text, 1.5, "4 4")).join("") : line(X(5), T - 6, X(5), B + 4, C.text, 1.5, "4 4");
  s += text(narrow ? X(5) - 40 : X(5), T - 13, t.bar, { size: 12.5, fill: C.soft, anchor: narrow ? "start" : "middle" });
  return svg(W, B + 32, s + text(L, B + 26, t.x, { size: 12.5, fill: C.soft }));
}
function morning(lang, narrow) {
  const t = { en: [["10:17", "Shipped", "dictionary as prompt"], ["10:56", "Reverted", "migration deleted too"], ["11:30", "Migration restored", "the one the revert deleted"], ["11:39", "Cleaned up", "orphaned column dropped"]], hr: [["10:17", "Pušteno u rad", "rječnik kao prompt"], ["10:56", "Povučeno", "obrisana i migracija"], ["11:30", "Migracija vraćena", "ona koju je revert obrisao"], ["11:39", "Počišćeno", "uklonjen zaostali stupac"]] }[lang];
  const down = { en: "backend crash-looping", hr: "backend se stalno ruši" }[lang];
  const mins = [0, 39, 73, 82];
  if (narrow) {
    const Y = [16, 116, 224, 308];
    let s = line(6, Y[0], 6, Y[3], C.muted, 2) + line(6, Y[1], 6, Y[2], C.wood, 6);
    t.forEach(([h, a, b], i) => (s += `<circle cx="6" cy="${Y[i]}" r="6" fill="${C.text}"/>` + text(30, Y[i] + 5, h, { size: 15, weight: 700 }) + text(84, Y[i] + 5, a, { size: 15, weight: 600 }) + text(84, Y[i] + 25, b, { size: 13, fill: C.soft })));
    return svg(380, 344, s + text(30, 182, down, { size: 14, fill: C.wood, weight: 600 }));
  }
  const X = (m) => 8 + (m / 82) * 640, y = 92;
  let s = line(X(0), y, X(82), y, C.muted, 2) + line(X(39), y, X(73), y, C.wood, 6) + text((X(39) + X(73)) / 2, y - 16, down, { size: 14, fill: C.wood, weight: 600, anchor: "middle" });
  t.forEach(([h, a, b], i) => {
    const up = i === 3, dy = up ? -58 : 34, x = X(mins[i]);
    if (up) s += line(x, y, x, y - 22, C.edge);
    s += `<circle cx="${x}" cy="${y}" r="6" fill="${C.text}"/>`;
    const an = i === 2 || i === 3 ? "middle" : i ? "middle" : "start", tx = i ? x : 2;
    s += text(tx, y + dy, `${h}  ${a}`, { size: 14.5, weight: 600, anchor: an }) + text(tx, y + dy + 20, b, { size: 13, fill: C.soft, anchor: an });
  });
  return svg(760, 160, s);
}

// ---------------------------------------------------------------- one newsroom, ten languages
const LANGS = { en: ["German", "French", "Italian", "Spanish", "Russian", "Turkish", "Chinese", "Japanese", "Hungarian"], hr: ["njemački", "francuski", "talijanski", "španjolski", "ruski", "turski", "kineski", "japanski", "mađarski"] };
function pivot(lang, narrow) {
  const t = { en: [["Croatian", "the source"], ["English", "the pivot"], "once, carefully", "from clean English"], hr: [["hrvatski", "izvornik"], ["engleski", "posrednik"], "jednom, pažljivo", "iz čistog engleskog"] }[lang];
  let s = "";
  if (!narrow) {
    s += box(0, 145, 150, 70, t[0]) + arrow([[150, 180], [297, 180]]) + text(224, 168, t[2], { anchor: "middle", size: 13, fill: C.soft }) + box(300, 145, 150, 70, t[1], true);
    LANGS[lang].forEach((l, i) => {
      const y = 20 + i * 40;
      s += `<path d="M450,180 C540,180 520,${y} 606,${y}" fill="none" stroke="${C.wood}" stroke-opacity="0.6" stroke-width="1.5"/>` + rect(608, y - 15, 152, 30, C.box, C.edge) + text(684, y + 5, l, { anchor: "middle", size: 14 });
    });
    return svg(760, 360, s);
  }
  s += box(90, 1, 200, 60, t[0]) + arrow([[190, 61], [190, 107]]) + text(202, 90, t[2], { size: 13, fill: C.soft }) + box(90, 110, 200, 60, t[1], true) + text(202, 196, t[3], { size: 13, fill: C.soft });
  LANGS[lang].forEach((l, i) => {
    const x = (i % 3) * 130, y = 226 + Math.floor(i / 3) * 46;
    s += rect(x, y, 120, 36, C.box, C.edge) + text(x + 60, y + 23, l, { anchor: "middle", size: 14 });
  });
  return svg(380, 356, s + arrow([[190, 170], [190, 222]], C.wood));
}
function owner(lang, narrow) {
  const t = { en: [["Next article", "picked by the query"], ["Already translated?", "costs one database query"], ["Translate", "costs a model call"], ["Publish", "WordPress"], ["Skip", "and count it"], "yes", "no"], hr: [["Sljedeći članak", "odabrao ga je upit"], ["Je li već preveden?", "stoji jedan upit u bazu"], ["Prevedi", "stoji poziv modelu"], ["Objavi", "WordPress"], ["Preskoči", "i ubroji"], "da", "ne"] }[lang];
  const lab = { size: 14, fill: C.wood, weight: 600 };
  if (!narrow) return svg(760, 190, box(0, 1, 160, 66, t[0]) + arrow([[160, 34], [203, 34]]) + box(206, 1, 190, 66, t[1], true) + arrow([[396, 34], [447, 34]]) + text(422, 24, t[6], { ...lab, anchor: "middle" }) + box(450, 1, 150, 66, t[2]) + arrow([[600, 34], [637, 34]]) + box(640, 1, 119, 66, t[3]) + arrow([[301, 67], [301, 119]]) + text(313, 98, t[5], lab) + box(206, 122, 190, 60, t[4]));
  return svg(380, 400, box(1, 1, 210, 60, t[0]) + arrow([[106, 61], [106, 107]]) + box(1, 110, 210, 66, t[1], true) + arrow([[211, 143], [257, 143]]) + text(234, 133, t[5], { ...lab, anchor: "middle" }) + box(260, 110, 119, 66, t[4]) + arrow([[106, 176], [106, 227]]) + text(118, 206, t[6], lab) + box(1, 230, 210, 60, t[2]) + arrow([[106, 290], [106, 336]]) + box(1, 339, 210, 60, t[3]));
}

// ---------------------------------------------------------------- the judge failed Croatian
function negation(lang, narrow) {
  const t = { en: ["The agent wrote", "What the small judge took from it", "“Cash on delivery is available”", "It skipped one word: “not”", "Verdict: fail, 12 times out of 12"], hr: ["Agent je napisao", "Što je mali sudac iz toga pročitao", "„Plaćanje pouzećem je dostupno”", "Preskočio je jednu riječ: „nije”", "Presuda: fail, 12 puta od 12"] }[lang];
  const W = narrow ? 380 : 760, big = narrow ? 30 : 38;
  const row = (y, skipped) => {
    const f = (s, fill, extra = "") => `<tspan fill="${fill}"${extra}>${s}</tspan>`;
    const main = skipped ? C.text : C.text;
    const nije = skipped ? f("nije", C.off, ' text-decoration="line-through"') : f("nije", C.wood);
    const open = `font-family="'Golos Text', sans-serif" font-size="${big}" font-weight="700" letter-spacing="-0.5"`;
    return narrow ? `<text x="0" y="${y}" ${open}>${f("Plaćanje pouzećem", main)}</text><text x="0" y="${y + 40}" ${open}>${nije} ${f("dostupno", main)}</text>` : `<text x="0" y="${y}" ${open}>${f("Plaćanje pouzećem", main)} ${nije} ${f("dostupno", main)}</text>`;
  };
  const d = narrow ? 40 : 0;
  let s = text(0, 16, t[0], { size: 14, fill: C.soft }) + row(62, false);
  const y2 = 112 + d;
  s += line(0, y2, W, y2, C.edge) + text(0, y2 + 34, t[1], { size: 14, fill: C.soft }) + row(y2 + 80, true);
  const y3 = y2 + 80 + d + 38;
  s += text(0, y3, t[2], { size: 17 }) + text(0, y3 + 28, t[3], { size: 14, fill: C.soft }) + text(narrow ? 0 : W, narrow ? y3 + 54 : y3, t[4], { size: 15, weight: 600, anchor: narrow ? "start" : "end", fill: C.text });
  return svg(W, y3 + (narrow ? 64 : 38), s);
}
function verdicts(lang, narrow) {
  const rows = { en: [["gpt-4o-mini, original prompt", 0], ["gpt-4o-mini + the negation clause", 12, 1], ["gpt-4o, original prompt", 12], ["gpt-4.1-mini, original prompt", 12]], hr: [["gpt-4o-mini, originalni prompt", 0], ["gpt-4o-mini + rečenica o negaciji", 12, 1], ["gpt-4o, originalni prompt", 12], ["gpt-4.1-mini, originalni prompt", 12]] }[lang];
  const k = { en: ["pass, the right verdict", "fail, the wrong one"], hr: ["pass, točna presuda", "fail, pogrešna presuda"] }[lang];
  const W = narrow ? 380 : 760, rh = narrow ? 62 : 44, st = narrow ? 26 : 30, sq = st - 6;
  const cell = (x, y, ok, c, z = sq) => (ok ? rect(x, y, z, z, c) : rect(x + 0.75, y + 0.75, z - 1.5, z - 1.5, "none", C.muted, 1.5) + line(x + z * 0.3, y + z * 0.3, x + z * 0.7, y + z * 0.7, C.soft, 1.5) + line(x + z * 0.7, y + z * 0.3, x + z * 0.3, y + z * 0.7, C.soft, 1.5));
  let s = "";
  rows.forEach(([name, n, hot], i) => {
    const y = i * rh + (narrow ? 24 : 6), ox = narrow ? 0 : 290;
    s += text(0, narrow ? y - 8 : y + 17, name, { size: 14, weight: hot ? 600 : 400, fill: hot ? C.wood : C.text });
    for (let j = 0; j < 12; j++) s += cell(ox + j * st, y, j < n, hot ? C.wood : C.soft);
    s += text(W, y + (narrow ? 15 : 17), `${n}/12`, { size: 15, weight: 600, anchor: "end" });
  });
  const ly = 4 * rh + 24, x2 = narrow ? 190 : 240;
  return svg(W, ly + 12, s + cell(0, ly - 12, true, C.soft, 14) + text(22, ly, k[0], { size: 13, fill: C.soft }) + cell(x2, ly - 12, false, C.soft, 14) + text(x2 + 22, ly, k[1], { size: 13, fill: C.soft }));
}

// ---------------------------------------------------------------- the moat is the verifier
function gate(lang, narrow) {
  const t = { en: [["Generator", "anyone can buy it"], ["Verifier", "you have to build it"], ["Ships", "to real users"], "passes", "fails: back, or dropped", "output"], hr: [["Generator", "može ga kupiti svatko"], ["Provjeravač", "morate ga izgraditi"], ["U produkciju", "stvarnim korisnicima"], "prolazi", "pada: natrag ili van", "rezultat"] }[lang];
  if (!narrow) return svg(760, 170, box(0, 1, 190, 76, t[0]) + arrow([[190, 39], [277, 39]]) + text(234, 28, t[5], { anchor: "middle", size: 13, fill: C.soft }) + box(280, 1, 200, 76, t[1], true) + arrow([[480, 39], [567, 39]], C.wood) + text(524, 28, t[3], { anchor: "middle", size: 13, fill: C.wood }) + box(570, 1, 189, 76, t[2]) + arrow([[380, 77], [380, 128], [95, 128], [95, 80]], C.muted, "5 4") + text(238, 150, t[4], { anchor: "middle", size: 13, fill: C.soft }));
  return svg(380, 356, box(1, 1, 220, 70, t[0]) + arrow([[111, 71], [111, 137]]) + text(123, 109, t[5], { size: 13, fill: C.soft }) + box(1, 140, 220, 70, t[1], true) + arrow([[111, 210], [111, 280]], C.wood) + text(123, 250, t[3], { size: 13, fill: C.wood }) + box(1, 283, 220, 70, t[2]) + arrow([[221, 175], [262, 175], [262, 36], [224, 36]], C.muted, "5 4") + t[4].split(": ").map((l, i) => text(272, 100 + i * 20, i ? l : `${l}:`, { size: 13, fill: C.soft })).join(""));
}
function retraction(lang, narrow) {
  const t = { en: ["Amplification with the broken solver", "Rebuilt, with energy conserved"], hr: ["Pojačanje uz pogrešan solver", "Iznova izgrađen, uz očuvanje energije"] }[lang];
  const W = narrow ? 380 : 760, full = narrow ? 380 : 620, v = ["1407×", `${num(1.4, lang, 1)}×`];
  const y2 = narrow ? 104 : 84;
  return svg(W, y2 + 56, text(0, 15, t[0], { size: 14, fill: C.soft }) + rect(0, 27, full, 26, C.muted) + (narrow ? text(368, 46, v[0], { size: 17, weight: 700, anchor: "end", fill: "#0c0c10" }) : text(full + 14, 48, v[0], { size: 26, weight: 700 })) + text(0, y2 + 15, t[1], { size: 14, fill: C.soft }) + rect(0, y2 + 27, 1.5, 26, C.wood) + text(14, y2 + 49, v[1], { size: 26, weight: 700, fill: C.wood }));
}

const figures = {
  "a-judge-that-mostly-agrees": { crossings, kicker },
  "every-obvious-fix-made-it-worse": { fixes, morning },
  "lider-translations-pipeline": { pivot, "check-first": owner },
  "the-judge-failed-croatian": { negation, verdicts },
  "verifier-not-generator": { gate, retraction },
};

// ---------------------------------------------------------------- covers: the post's idea as an exhibit, with one person for scale
const person = (x, base, h = 74) => `<svg x="${x}" y="${base - h}" width="${(h * PERSON.w) / PERSON.h}" height="${h}" viewBox="0 0 ${PERSON.w} ${PERSON.h}">${PERSON.body}</svg>`;
const floor = (y = 520) => line(90, y, 1110, y, "rgba(255,255,255,0.22)", 2);
const big = (x, y, s, size, fill = C.text, anchor = "start") => `<text x="${x}" y="${y}" font-family="'Golos Text'" font-size="${size}" font-weight="700" letter-spacing="${-size * 0.04}" fill="${fill}" text-anchor="${anchor}">${s}</text>`;
const covers = {
  "a-judge-that-mostly-agrees": () => Array.from({ length: 20 }, (_, i) => rect(90 + (i % 7) * 118, 402 - Math.floor(i / 7) * 118, 104, 104, i < 15 ? C.wood : C.off)).join("") + person(990, 506, 130),
  "every-obvious-fix-made-it-worse": () => FIXES.map(([, , v], i) => rect(90 + i * 172, 520 - v * 13.6, 140, v * 13.6, i ? "#8f8e8b" : C.wood)).join("") + line(90, 452, 950, 452, C.text, 3, "12 10") + floor() + person(1010, 520, 130),
  "lider-translations-pipeline": () => {
    const ys = LANGS.en.map((_, i) => 82 + i * 58);
    return ys.map((y) => `<path d="M610,314 C770,314 740,${y} 890,${y}" fill="none" stroke="${C.wood}" stroke-width="2.5"/>`).join("") + line(290, 314, 430, 314, C.muted, 3) + rect(90, 234, 200, 160, C.box, C.edge, 2) + big(190, 338, "HR", 72, C.text, "middle") + rect(430, 234, 180, 160, C.box, C.wood, 3) + big(520, 338, "EN", 72, C.wood, "middle") + ["DE", "FR", "IT", "ES", "RU", "TR", "ZH", "JA", "HU"].map((c, i) => big(906, ys[i] + 14, c, 40)).join("") + person(168, 234, 110);
  },
  "the-judge-failed-croatian": () => big(90, 270, "Pouzećem", 128) + big(90, 400, "nije", 128, C.wood) + big(362, 400, "dostupno", 128) + `<path d="M84,362 H338" stroke="${C.text}" stroke-width="9"/>` + floor(520) + person(1010, 520, 130),
  "verifier-not-generator": () => {
    let s = "";
    for (let i = 0; i < 40; i++) s += rect(90 + (i % 8) * 62, 206 + Math.floor(i / 8) * 63, 46, 46, C.off);
    s += rect(640, 110, 26, 410, C.wood);
    for (let i = 0; i < 6; i++) s += rect(740 + (i % 3) * 62, 395 + Math.floor(i / 3) * 63, 46, 46, C.text);
    return s + floor() + person(1010, 520, 130);
  },
  // The learning curve from the post: 125 to 2,000 labels, against the teacher's 97.3%.
  "distilling-jev-for-mojkraj-triage": () => {
    const p = [89.3, 92.7, 93.7, 93.7, 94.4].map((a, i) => [120 + i * 200, 520 - (a - 85) * 30]);
    return line(90, 151, 1110, 151, C.soft, 3, "12 10") + `<path d="M${p.map((q) => q.join(",")).join(" L")}" fill="none" stroke="${C.wood}" stroke-width="7"/>` + p.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${C.wood}"/>`).join("") + floor() + person(1010, 520, 130);
  },
};

// The scale figure, as drawn in the site's own Figure component.
const PERSON = { w: 16, h: 40, body: `<g fill="#ff4d4d"><circle cx="8" cy="4" r="3.6"/><path d="M3.4 9.6h9.2l-1 13.4H4.4z"/><rect x="4.6" y="22.4" width="2.8" height="16.6" rx="1.4"/><rect x="8.6" y="22.4" width="2.8" height="16.6" rx="1.4"/><rect x="0.6" y="10.4" width="2.4" height="12" rx="1.2" transform="rotate(8 1.8 10.4)"/><rect x="13" y="10.4" width="2.4" height="12" rx="1.2" transform="rotate(-8 14.2 10.4)"/></g>` };

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1200, height: 800 } });
const fonts = `<link href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600;700&display=block" rel="stylesheet">`;
await page.setContent(`<!doctype html><html><head><meta charset="utf-8">${fonts}<style>html,body{margin:0;background:${C.bg}} svg{display:block}</style></head><body><b style="font-family:'Golos Text'">čćžšđ</b></body></html>`, { waitUntil: "networkidle" });
const shoot = async (html) => {
  await page.evaluate((h) => (document.body.innerHTML = h), html);
  await page.evaluate(() => document.fonts.ready);
  return page.locator("#f").screenshot({ type: "png" });
};
let n = 0;
for (const [slug, set] of Object.entries(figures)) {
  if (!slug.includes(only)) continue;
  const out = path.join(ROOT, "public/blog", slug);
  mkdirSync(out, { recursive: true });
  for (const [name, draw] of Object.entries(set)) for (const lang of ["en", "hr"]) for (const narrow of [false, true]) {
    const png = await shoot(`<div id="f" style="display:inline-block;padding:${narrow ? "24px 20px" : "32px 28px"};background:${C.bg}">${draw(lang, narrow)}</div>`);
    await sharp(png).webp({ quality: 88 }).toFile(path.join(out, `${name}-${lang}${narrow ? "-sm" : ""}.webp`));
    n++;
  }
}
mkdirSync(path.join(ROOT, "public/og/blog"), { recursive: true });
for (const [slug, draw] of Object.entries(covers)) {
  if (!slug.includes(only)) continue;
  const png = await shoot(`<div id="f" style="width:1200px;height:630px;background:radial-gradient(ellipse 60% 75% at 72% 0%, rgb(255 210 166 / 0.15), transparent 72%), #0e0f12">${svg(1200, 630, draw())}</div>`);
  await sharp(png).resize(1200).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(ROOT, "public/og/blog", `${slug}.jpg`));
  n++;
}
await browser.close();
console.log(`${n} images`);
