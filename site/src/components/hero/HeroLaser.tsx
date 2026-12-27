"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { localePath, type Locale } from "@/i18n/config";
import styles from "./HeroLaser.module.css";
import { drawScreen, screenBox, type View } from "./liveScreen";
import { boxOf, trace, type Device } from "./laserTrace";

// Rendered exhibits on a turntable (Blender, design-src/hero-exhibits.blend), cut into being by the
// LumiVerse laser: one sweep conjures the gold wireframe out of thin air, a second sweep cuts it into
// the solid device showing one of our products. Then the next exhibit. The layers are stills
// rendered from one camera, so wireframe and solid line up exactly; only the reveal is animated.

const FRAME = { w: 1600, h: 1100 };

// Every layer comes in 800, 1100 and 1600 wide; a phone takes the 1100, a desktop the full frame.
const SIZES = "(max-aspect-ratio: 1/1) 100vw, 60vw";
const srcSet = (name: string) => `/hero/${name}-800.webp 800w, /hero/${name}-1100.webp 1100w, /hero/${name}.webp 1600w`;
// One round trip: up drawing the wireframe, straight back down making it solid.
const T = { wire: 1150, cut: 850, hold: 4800, vanish: 520 };
// The first device goes up faster, so a visitor sees a finished product within about 3 seconds.
const FIRST = { wire: 700, cut: 550 };

// The nine homepage projects, in the same order as the list below the hero. Three rendered devices
// take turns, so the same one never comes up twice in a row.
const PRODUCTS = [
  { id: "mojkraj", name: "MOJ KRAJ.", device: "monitor" },
  { id: "moj-kolega", name: "Moj Kolega", device: "laptop" },
  { id: "bridj", name: "Bridj", device: "workstation" },
  { id: "titlomat", name: "Titlomat", device: "monitor" },
  { id: "tvrtko", name: "Tvrtko.ai", device: "laptop" },
  { id: "lider-translations", name: "Lider Translations", device: "workstation" },
  { id: "country-guides", name: "Country Guides", device: "monitor" },
  { id: "overserved", name: "Overserved", device: "workstation" },
  { id: "barcoder", name: "Barcoder", device: "laptop" },
] as const satisfies readonly { id: string; name: string; device: Device }[];
type ProductId = (typeof PRODUCTS)[number]["id"];
const DEVICES: Device[] = ["monitor", "laptop", "workstation"];

// The rendered device with the product's opening page on it; MOJ KRAJ. opens in the page's language.
// New ones are made without Blender: design-src/solid-screens.mjs.
const solidOf = (id: ProductId, lang: Locale) => (id === "mojkraj" ? `solid-mojkraj-${lang}` : `solid-${id}`);

// What plays on each screen once it exists: a recording of the live product, or for Bridj a real
// screenshot. The view starts on the whole page and pushes in on the part that matters.
type Live = { src: Record<Locale, string>; from: View; to: View; start: number; push: number };
const both = (src: string) => ({ en: src, hr: src });
const LIVE: Record<ProductId, Live> = {
  mojkraj: { src: { en: "/hero/live/mojkraj-en.mp4", hr: "/hero/live/mojkraj-hr.mp4" }, from: [0, 0, 1024], to: [0, 20, 900], start: 700, push: 4200 },
  // A customer asks what it costs; the agent checks and answers.
  "moj-kolega": { src: { en: "/hero/live/moj-kolega-en.mp4", hr: "/hero/live/moj-kolega-hr.mp4" }, from: [0, 0, 1280], to: [700, 30, 580], start: 500, push: 1300 },
  bridj: { src: both("/hero/live/bridj.webp"), from: [0, 0, 2560], to: [490, 100, 1930], start: 700, push: 4200 },
  // The same line, subtitled in Croatian and then in English.
  titlomat: { src: both("/hero/live/titlomat.mp4"), from: [0, 0, 1280], to: [640, 270, 640], start: 500, push: 1300 },
  // A search for LumiVerse, from the first letter to the company's page.
  tvrtko: { src: both("/hero/live/tvrtko.mp4"), from: [0, 0, 1280], to: [0, 60, 820], start: 2500, push: 1600 },
  // One front page in five of its languages.
  "lider-translations": { src: both("/hero/live/lider-translations.mp4"), from: [0, 0, 1280], to: [0, 0, 1060], start: 700, push: 4200 },
  "country-guides": { src: both("/hero/live/country-guides.mp4"), from: [0, 0, 1024], to: [50, 20, 920], start: 700, push: 4200 },
  // A level being played.
  overserved: { src: both("/hero/live/overserved.mp4"), from: [0, 0, 1280], to: [130, 50, 1000], start: 700, push: 4200 },
  barcoder: { src: both("/hero/live/barcoder.mp4"), from: [0, 0, 1280], to: [250, 60, 850], start: 700, push: 4200 },
};

type Phase = "idle" | "wire" | "solid" | "hold" | "vanish";
type Copy = { pick: string; what: Record<ProductId, string>; alt: Record<ProductId, string> };
type Spark = { x: number; y: number; vx: number; vy: number; life: number };


export function HeroLaser({ lang, copy }: { lang: Locale; copy: Copy }) {
  const [product, setProduct] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [reduced, setReduced] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const wire = useRef<HTMLDivElement>(null);
  const solid = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reveal = useRef<HTMLCanvasElement>(null);
  const live = useRef<HTMLCanvasElement>(null);
  const sources = useRef(new Map<string, HTMLVideoElement | HTMLImageElement>());
  // The next exhibit, when a visitor picked one; and whether something holds the current one on stage.
  const next = useRef<number | null>(null);
  const first = useRef(true);
  const [held, setHeld] = useState(false);
  const [away, setAway] = useState(false);

  // Start when the headline has been laser-written (or after a fallback delay).
  useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Whichever comes first, the title event or the fallback, starts it; the other is ignored.
    let started = false;
    const go = () => {
      if (started) return;
      started = true;
      window.clearTimeout(fallback);
      if (isReduced) setReduced(true);
      else setPhase("wire");
    };
    window.addEventListener("lv:title-written", go, { once: true });
    const fallback: number = window.setTimeout(() => go(), 2600);
    return () => {
      window.removeEventListener("lv:title-written", go);
      window.clearTimeout(fallback);
    };
  }, []);

  // Timeline between the cuts.
  useEffect(() => {
    if (phase === "hold") {
      // A pointer or focus on the controls keeps the exhibit on stage; so does scrolling past it.
      if (held || away) return;
      const id = window.setTimeout(() => setPhase("vanish"), T.hold);
      return () => window.clearTimeout(id);
    }
    if (phase === "vanish") {
      const id = window.setTimeout(() => {
        const picked = next.current;
        next.current = null;
        setProduct((i) => picked ?? (i + 1) % PRODUCTS.length);
        setPhase("wire");
      }, T.vanish);
      return () => window.clearTimeout(id);
    }
  }, [phase, held, away]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Fetches a screen's recording ahead of its turn. Skipped when the visitor asks to save data;
  // the rendered still is on the device either way.
  const load = useCallback(
    (i: number) => {
      const src = LIVE[PRODUCTS[i % PRODUCTS.length].id].src[lang];
      const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      if (saving || sources.current.has(src)) return;
      if (src.endsWith(".mp4")) {
        const v = document.createElement("video");
        v.muted = true;
        v.playsInline = true;
        v.preload = "auto";
        v.src = src;
        v.load();
        sources.current.set(src, v);
      } else {
        const img = new Image();
        img.src = src;
        sources.current.set(src, img);
      }
    },
    [lang],
  );
  useEffect(() => {
    if (phase === "idle" || phase === "wire") load(product);
    if (phase === "hold") {
      first.current = false;
      load(product + 1);
    }
  }, [phase, product, load]);

  // Plays the product on its screen from the moment the cut starts until the device vanishes.
  // Until the recording is ready the rendered still stands in; both open on the same page.
  const playing = phase === "solid" || phase === "hold" || phase === "vanish";
  useEffect(() => {
    const cv = live.current;
    const ctx = cv?.getContext("2d");
    if (!playing || !cv || !ctx) return;
    const { id, device } = PRODUCTS[product];
    const { src, from, to, start, push } = LIVE[id];
    const media = sources.current.get(src[lang]);
    const video = media instanceof HTMLVideoElement ? media : null;
    if (!media) return;
    const isReady = () => (video ? video.readyState >= 3 : (media as HTMLImageElement).complete && (media as HTMLImageElement).naturalWidth > 0);
    const box = screenBox(device);
    cv.width = box.w;
    cv.height = box.h;
    Object.assign(cv.style, { left: `${(box.x / FRAME.w) * 100}%`, top: `${(box.y / FRAME.h) * 100}%`, width: `${(box.w / FRAME.w) * 100}%`, height: `${(box.h / FRAME.h) * 100}%` });
    if (video) {
      video.currentTime = 0;
      video.play().catch(() => {});
    }
    let raf = 0;
    let began = 0;
    const tick = (now: number) => {
      if (!began && !isReady()) {
        raf = requestAnimationFrame(tick);
        return;
      }
      began ||= now;
      const size = video ? { w: video.videoWidth, h: video.videoHeight } : { w: (media as HTMLImageElement).naturalWidth, h: (media as HTMLImageElement).naturalHeight };
      const t = Math.min(1, Math.max(0, (now - began - start) / push));
      const k = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      if (!video || video.readyState >= 2) drawScreen(ctx, device, media, from.map((v, i) => v + (to[i] - v) * k) as View, size);
      // Once the view has settled and the recording has ended, the last frame simply stays.
      if (t < 1 || (video && !video.ended)) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      video?.pause();
      cv.width = 0;
    };
  }, [playing, product, lang]);

  // A marker brings its device on: at once while the laser is working, after a vanish otherwise.
  const pick = (i: number) => {
    if (i === product && phase !== "vanish") return;
    load(i);
    if (reduced) setProduct(i);
    else if (phase === "hold" || phase === "vanish") {
      next.current = i;
      setPhase("vanish");
    } else {
      setProduct(i);
      setPhase("wire");
    }
  };

  // Tell the headline an exhibit has settled, so it can swap its word while the laser is idle.
  useEffect(() => {
    if (phase === "hold") window.dispatchEvent(new CustomEvent("lv:exhibit-hold", { detail: product }));
  }, [phase, product]);

  // The cuts. Wire: four beams from the logo dot trace the device's real edges at once and
  // the wireframe appears where they pass. Solid: a cut line sweeps down with three beams
  // scanning along it, the finished device appearing above the line.
  useEffect(() => {
    if (phase !== "wire" && phase !== "solid") return;
    const box = stage.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    const wireEl = wire.current;
    const device = PRODUCTS[product].device;
    const wireImg = wireEl?.querySelector<HTMLImageElement>("img[data-active]");
    const solidEl = solid.current;
    const rv = reveal.current;
    const rctx = rv?.getContext("2d");
    if (!box || !cv || !ctx || !wireEl || !wireImg || !solidEl || !rv || !rctx) return;
    const origin = document.querySelector<HTMLElement>("[data-laser-origin]");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = innerWidth * dpr;
    cv.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    origin?.setAttribute("data-firing", "");

    const isWire = phase === "wire";
    const pace = first.current ? FIRST : T;
    const duration = isWire ? pace.wire : pace.cut;
    const area = boxOf(device);
    const top = area.y;
    const bottom = area.y + area.h;
    const sparks: Spark[] = [];
    let raf = 0;
    let start = 0;
    let last = 0;
    let finished = false;

    const tick = (now: number) => {
      start ||= now;
      const dt = Math.min(40, now - (last || now));
      last = now;
      const t = Math.min(1, (now - start) / duration);
      const r = box.getBoundingClientRect();
      const toScreen = (x: number, y: number): [number, number] => [r.left + (x / FRAME.w) * r.width, r.top + (y / FRAME.h) * r.height];
      let heads: [number, number][] = [];
      let lineY = 0;

      if (isWire) {
        // Reveal the real wireframe through the traced strokes, plus a hot glow on fresh edges.
        const k = 1 - (1 - t) * (1 - t) * (1 - t * 0.6);
        rctx.clearRect(0, 0, FRAME.w, FRAME.h);
        rctx.lineCap = "round";
        rctx.lineJoin = "round";
        rctx.globalCompositeOperation = "source-over";
        rctx.strokeStyle = "#fff";
        rctx.lineWidth = 26;
        const frameHeads = trace(rctx, device, k);
        rctx.stroke();
        rctx.globalCompositeOperation = "source-in";
        rctx.drawImage(wireImg, 0, 0, FRAME.w, FRAME.h);
        rctx.globalCompositeOperation = "lighter";
        trace(rctx, device, k);
        rctx.strokeStyle = `rgba(255, 214, 140, ${0.6 * (1 - t)})`;
        rctx.lineWidth = 2.5;
        rctx.stroke();
        rctx.globalCompositeOperation = "source-over";
        heads = t < 1 ? frameHeads.map(([x, y]) => toScreen(x, y)) : [];
      } else {
        const k = 1 - (1 - t) * (1 - t);
        const y = top + (bottom - top) * k;
        solidEl.style.clipPath = t >= 1 ? "inset(0 0 0 0)" : `inset(0 0 ${100 - (y / FRAME.h) * 100}% 0)`;
        const [x0, ly] = toScreen(area.x, y);
        const [x1] = toScreen(area.x + area.w, y);
        lineY = ly;
        if (t < 1) {
          heads = [0, 0.33, 0.66].map((off) => {
            const scan = Math.abs((((now / 190 + off * 2) % 2) + 2) % 2 - 1);
            return [x0 + (x1 - x0) * scan, ly] as [number, number];
          });
          ctx.clearRect(0, 0, innerWidth, innerHeight);
          ctx.globalCompositeOperation = "lighter";
          const line = ctx.createLinearGradient(x0, 0, x1, 0);
          line.addColorStop(0, "rgba(255,77,77,0)");
          line.addColorStop(0.08, "rgba(255,130,110,0.6)");
          line.addColorStop(0.92, "rgba(255,130,110,0.6)");
          line.addColorStop(1, "rgba(255,77,77,0)");
          ctx.fillStyle = line;
          ctx.fillRect(x0, lineY - 0.6, x1 - x0, 1.2);
          ctx.fillStyle = "rgba(255,77,77,0.08)";
          ctx.fillRect(x0, lineY - 4, x1 - x0, 8);
        }
      }

      if (isWire || t >= 1) ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.globalCompositeOperation = "lighter";
      const o = origin?.getBoundingClientRect();
      for (const [hx, hy] of heads) {
        if (o) {
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(o.left + o.width / 2, o.top + o.height / 2);
          ctx.lineTo(hx, hy);
          ctx.strokeStyle = "rgba(255,77,77,0.1)";
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.strokeStyle = "rgba(255,190,170,0.5)";
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
        // Where the beam meets the work it burns gold, like the lines it leaves behind.
        const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, 15);
        glow.addColorStop(0, "rgba(255,246,228,0.95)");
        glow.addColorStop(0.3, "rgba(255,190,110,0.6)");
        glow.addColorStop(1, "rgba(255,150,80,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(hx, hy, 15, 0, Math.PI * 2);
        ctx.fill();
        for (let n = 0; n < 2; n++) {
          const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
          const v = 0.07 + Math.random() * 0.22;
          sparks.push({ x: hx, y: hy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1 });
        }
      }
      for (let n = sparks.length - 1; n >= 0; n--) {
        const sp = sparks[n];
        sp.life -= dt / 420;
        if (sp.life <= 0) {
          sparks.splice(n, 1);
          continue;
        }
        sp.vy += 0.0007 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        ctx.fillStyle = `rgba(255,${150 + 80 * sp.life},${110 * sp.life},${sp.life})`;
        ctx.fillRect(sp.x, sp.y, 1.8, 1.8);
      }
      ctx.globalCompositeOperation = "source-over";

      if (t >= 1 && !finished) {
        finished = true;
        origin?.removeAttribute("data-firing");
        if (isWire) {
          // Hand over from the traced reveal to the finished wireframe still.
          wireEl.style.clipPath = "inset(0 0 0 0)";
          rctx.clearRect(0, 0, FRAME.w, FRAME.h);
        }
        setPhase(isWire ? "solid" : "hold");
      }
      if (t < 1 || sparks.length) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      origin?.removeAttribute("data-firing");
    };
  }, [phase, product]);

  // Before each wire cut, both device layers start fully hidden again.
  useEffect(() => {
    if (phase === "wire") {
      if (wire.current) wire.current.style.clipPath = "inset(100% 0 0 0)";
      if (solid.current) solid.current.style.clipPath = "inset(100% 0 0 0)";
    }
  }, [phase, product]);

  const p = PRODUCTS[product];
  const showSolid = reduced || phase === "solid" || phase === "hold" || phase === "vanish";

  return (
    <div className={styles.wrap}>
      <figure className={styles.scene}>
        <div ref={stage} className={styles.stage} data-phase={phase} data-reduced={reduced || undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element -- layered stills, sized by the frame */}
          <img
            className={styles.layer}
            src="/hero/stage.webp"
            srcSet={srcSet("stage")}
            sizes={SIZES}
            alt=""
            width={FRAME.w}
            height={FRAME.h}
            fetchPriority="high"
          />
          <div ref={wire} className={`${styles.layer} ${styles.wire}`}>
            {DEVICES.map((device) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={device}
                className={styles.layer}
                src={`/hero/wire-${device}.webp`}
                srcSet={srcSet(`wire-${device}`)}
                sizes={SIZES}
                fetchPriority={device === PRODUCTS[0].device ? undefined : "low"}
                alt=""
                width={FRAME.w}
                height={FRAME.h}
                data-active={device === p.device || undefined}
              />
            ))}
          </div>
          <canvas ref={reveal} className={`${styles.layer} ${styles.wire} ${styles.reveal}`} width={FRAME.w} height={FRAME.h} aria-hidden />
          <div
            ref={solid}
            className={`${styles.layer} ${styles.solid}`}
            style={{ "--sheen-mask": `url(/hero/${solidOf(p.id, lang)}.webp)` } as CSSProperties}
          >
            {/* Only the product on stage and the one after it, so a visit never fetches all nine up front. */}
            {PRODUCTS.map((item, i) => (i === product || i === (product + 1) % PRODUCTS.length) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={item.id}
                className={styles.layer}
                src={`/hero/${solidOf(item.id, lang)}.webp`}
                srcSet={srcSet(solidOf(item.id, lang))}
                sizes={SIZES}
                fetchPriority={i === 0 ? undefined : "low"}
                alt={i === product && showSolid ? copy.alt[item.id] : ""}
                width={FRAME.w}
                height={FRAME.h}
                data-active={i === product || undefined}
              />
            ))}
            <canvas ref={live} className={styles.live} width={0} height={0} aria-hidden />
          </div>
        </div>
        <figcaption
          className={styles.controls}
          data-visible={phase !== "idle" || reduced || undefined}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
          onBlur={() => setHeld(false)}
        >
          <a className={styles.placard} href={localePath(lang, `/${p.id}`)}>
            <span className={styles.placardName}>{p.name}</span>
            <span className={styles.placardWhat}>{copy.what[p.id]}</span>
          </a>
          <span className={styles.markers} role="group" aria-label={copy.pick}>
            {PRODUCTS.map((item, i) => (
              <button key={item.id} type="button" className={styles.marker} aria-label={item.name} aria-current={i === product || undefined} onClick={() => pick(i)} />
            ))}
          </span>
        </figcaption>
      </figure>
      <canvas ref={canvas} className={styles.beam} aria-hidden />
    </div>
  );
}
