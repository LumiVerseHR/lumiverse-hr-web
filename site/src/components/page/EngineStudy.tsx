import type { CSSProperties } from "react";
import s from "@/components/sections/sections.module.css";
import styles from "./Research.module.css";

// Decode speed on one benchmark only: the same ten chat questions, one at a time, on one card.
// Source: aiheat, docs/DEVLOG.md (4 and 8 Dec 2026) and bench/results/qwen4/. The v1-v5 figures and
// the later live-server ones come from other tests, so they never go in this chart.
const RUNS = [
  { id: "llama", name: "llama.cpp", speed: 182 },
  { id: "v6", name: "v6", speed: 192 },
  { id: "v7", name: "v7", speed: 240 },
  { id: "v8", name: "v8", speed: 274 },
  { id: "v9", name: "v9", speed: 292 },
  { id: "v12", name: "v12", speed: 309 },
  { id: "v13", name: "v13", speed: 318 },
  { id: "v15", name: "v15", speed: 321 },
  { id: "v20", name: "v20", speed: 340 },
] as const;
const MAX = Math.max(...RUNS.map((r) => r.speed));

type Copy = {
  label: string;
  title: string;
  lede: string;
  how: string;
  steps: [string, string][];
  chart: { title: string; runs: Record<(typeof RUNS)[number]["id"], string>; caption: string };
  failed: string;
  failedLede: string;
  deadEnds: [string, string][];
  facts: [string, string][];
  honest: string;
};

// Our own inference engine for Qwen4: what each version changed, what it gained, and what failed.
export function EngineStudy({ copy }: { copy: Copy }) {
  return (
    <section id="engine" className={`${s.section} ${s.tight}`} aria-labelledby="engine-title">
      <div className={s.inner}>
        <p className={styles.label}>{copy.label}</p>
        <h2 id="engine-title" className={s.title}>{copy.title}</h2>
        <p className={s.lede}>{copy.lede}</p>
        <div className={`${styles.split} ${styles.top}`}>
          <div>
            <h3 className={styles.how}>{copy.how}</h3>
            <ol className={styles.steps}>
              {copy.steps.map(([title, body]) => (
                <li key={title}>
                  <strong>{title}</strong>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
          </div>
          <figure className={styles.chart}>
            <h3 className={styles.how}>{copy.chart.title}</h3>
            <ol className={styles.runs} style={{ "--ref": `${(RUNS[0].speed / MAX) * 100}%` } as CSSProperties}>
              {RUNS.map((r) => (
                <li key={r.id} data-reference={r.id === "llama" || undefined}>
                  <span className={styles.run}>
                    <strong>{r.name}</strong> <span>{copy.chart.runs[r.id]}</span>
                  </span>
                  <span className={styles.speed}>{r.speed}</span>
                  <span className={styles.track} aria-hidden>
                    <span style={{ width: `${(r.speed / MAX) * 100}%` }} />
                  </span>
                </li>
              ))}
            </ol>
            <figcaption>{copy.chart.caption}</figcaption>
          </figure>
        </div>
        <div className={styles.failed}>
          <h3 className={styles.how}>{copy.failed}</h3>
          <p>{copy.failedLede}</p>
          <ul>
            {copy.deadEnds.map(([title, body]) => (
              <li key={title}>
                <strong>{title}</strong>
                <p>{body}</p>
              </li>
            ))}
          </ul>
        </div>
        <dl className={styles.facts}>
          {copy.facts.map(([value, label]) => (
            <div key={label}>
              <dt>{value}</dt>
              <dd>{label}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.honest}>{copy.honest}</p>
      </div>
    </section>
  );
}
