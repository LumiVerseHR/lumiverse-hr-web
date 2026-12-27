import data from "@/content/hero-paths.json";
import type { Device } from "./laserTrace";

// The real product, playing on the rendered device. A source frame (a recording of the live site,
// or a real screenshot) is drawn in narrow strips between the screen's top and bottom edge, in
// render-pixel coordinates, so it sits exactly on the panel, the curved one included.

type Pt = [number, number];
type Edges = { top: Pt[]; bottom: Pt[] };

// The curved panel's outline is the longest path its beam walks; the flat panels are plain corners.
const curved = (() => {
  const paths = (data.devices.workstation.beams as unknown as Pt[][][])[1];
  const outline = paths.reduce((a, b) => (b.length > a.length ? b : a));
  const mid = (Math.min(...outline.map((p) => p[1])) + Math.max(...outline.map((p) => p[1]))) / 2;
  const edge = (keep: (y: number) => boolean) => {
    const pts = outline.filter((p) => keep(p[1])).sort((a, b) => a[0] - b[0]);
    return pts.filter((p, i) => !i || p[0] !== pts[i - 1][0]);
  };
  return { top: edge((y) => y < mid), bottom: edge((y) => y > mid) };
})();

const EDGES: Record<Device, Edges> = {
  laptop: { top: [[555, 259], [1057, 269]], bottom: [[542, 566], [1045, 586]] },
  monitor: { top: [[440, 142], [1125, 151]], bottom: [[448, 517], [1109, 541]] },
  workstation: curved,
};

// The lamp leaves the panels at about 80% white; the recording is dimmed to match the render.
const DIM = "rgb(205 205 204)";
const STRIPS = 48;

const at = (line: Pt[], u: number): Pt => {
  const x = line[0][0] + (line[line.length - 1][0] - line[0][0]) * u;
  let i = 1;
  while (i < line.length - 1 && line[i][0] < x) i++;
  const [a, b] = [line[i - 1], line[i]];
  return [x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])];
};

/** The screen's bounding box in the render, for placing the canvas. */
export function screenBox(device: Device) {
  const pts = [...EDGES[device].top, ...EDGES[device].bottom];
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x = Math.floor(Math.min(...xs)) - 1;
  const y = Math.floor(Math.min(...ys)) - 1;
  return { x, y, w: Math.ceil(Math.max(...xs)) + 1 - x, h: Math.ceil(Math.max(...ys)) + 1 - y };
}

/** Part of the source to show: left, top and width in source pixels; the height follows the panel. */
export type View = [number, number, number];

export function drawScreen(ctx: CanvasRenderingContext2D, device: Device, source: CanvasImageSource, view: View, size: { w: number; h: number }) {
  const { top, bottom } = EDGES[device];
  const box = screenBox(device);
  const panel = (top[top.length - 1][0] - top[0][0]) / (bottom[0][1] - top[0][1]);
  const [sx, sy, sw] = view;
  const sh = Math.min(sw / panel, size.h - sy);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, box.w, box.h);
  ctx.globalCompositeOperation = "source-over";
  for (let i = 0; i < STRIPS; i++) {
    const p = at(top, i / STRIPS);
    const q = at(top, (i + 1) / STRIPS);
    const r = at(bottom, i / STRIPS);
    const w = Math.hypot(q[0] - p[0], q[1] - p[1]);
    // One strip as a parallelogram, a pixel wider than its slot so no seam shows between strips.
    const over = i < STRIPS - 1 ? 1 : 0;
    ctx.setTransform((q[0] - p[0]) / w, (q[1] - p[1]) / w, r[0] - p[0], r[1] - p[1], p[0] - box.x, p[1] - box.y);
    ctx.drawImage(source, sx + (sw * i) / STRIPS, sy, (sw / STRIPS) * (1 + over / w), sh, 0, 0, w + over, 1);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = DIM;
  // Multiply would also paint the empty corners of the box, so the fill follows the panel's outline.
  ctx.beginPath();
  [...top, ...[...bottom].reverse()].forEach(([x, y], i) => (i ? ctx.lineTo(x - box.x, y - box.y) : ctx.moveTo(x - box.x, y - box.y)));
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
}
