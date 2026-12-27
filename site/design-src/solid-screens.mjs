// Puts a product's opening frame on an already rendered device, so a new hero exhibit needs no Blender
// render: the site's own drawScreen() paints the first frame of its recording onto the panel of an
// existing solid-*.webp. Run from site/:  node design-src/solid-screens.mjs [name ...]
// Needs ffmpeg, ImageMagick (magick) and an installed Chrome.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const require = createRequire(resolve("package.json"));
const ts = require("typescript");
const { chromium } = createRequire(resolve("../package.json"))("@playwright/test");

const BASE = { laptop: "solid-moj-kolega", monitor: "solid-titlomat", workstation: "solid-bridj" };
const SCREENS = {
  "mojkraj-en": "monitor",
  "mojkraj-hr": "monitor",
  tvrtko: "laptop",
  "lider-translations": "workstation",
  "country-guides": "monitor",
  overserved: "workstation",
  barcoder: "laptop",
};

const dir = mkdtempSync(join(tmpdir(), "solid-"));
const uri = (file, type) => `data:${type};base64,${readFileSync(file).toString("base64")}`;
const code = ts
  .transpileModule(readFileSync("src/components/hero/liveScreen.ts", "utf8"), { compilerOptions: { module: "ESNext", target: "ES2022" } })
  .outputText.replace(/^import data from .*$/m, `const data = ${readFileSync("src/content/hero-paths.json", "utf8")};`)
  .replace(/^export /gm, "");

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
await page.addScriptTag({ content: `${code}\nwindow.screen_ = { drawScreen, screenBox };` });
for (const name of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SCREENS)) {
  const device = SCREENS[name];
  const frame = join(dir, `${name}.png`);
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", `public/hero/live/${name}.mp4`, "-frames:v", "1", frame]);
  const png = await page.evaluate(
    async ({ device, base, frame }) => {
      const load = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
      const [b, f] = await Promise.all([load(base), load(frame)]);
      const out = Object.assign(document.createElement("canvas"), { width: 1600, height: 1100 });
      const box = window.screen_.screenBox(device);
      const panel = Object.assign(document.createElement("canvas"), { width: box.w, height: box.h });
      window.screen_.drawScreen(panel.getContext("2d"), device, f, [0, 0, f.naturalWidth], { w: f.naturalWidth, h: f.naturalHeight });
      const ctx = out.getContext("2d");
      ctx.drawImage(b, 0, 0, 1600, 1100);
      ctx.drawImage(panel, box.x, box.y);
      return out.toDataURL("image/png").split(",")[1];
    },
    { device, base: uri(`public/hero/${BASE[device]}.webp`, "image/webp"), frame: uri(frame, "image/png") },
  );
  const full = join(dir, `solid-${name}.png`);
  writeFileSync(full, Buffer.from(png, "base64"));
  for (const [w, suffix] of [[1600, ""], [1100, "-1100"], [800, "-800"]])
    execFileSync("magick", [full, "-resize", `${w}x`, "-quality", "84", `public/hero/solid-${name}${suffix}.webp`]);
  console.log(name, device);
}
await browser.close();
rmSync(dir, { recursive: true });
