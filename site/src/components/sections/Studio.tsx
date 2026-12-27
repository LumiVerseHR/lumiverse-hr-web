import type { Dictionary } from "@/i18n/dictionaries";
import s from "./sections.module.css";
import styles from "./Studio.module.css";

// Who we are, how we work and who leads it.
export function Studio({ dict }: { dict: Dictionary }) {
  return (
    <section id="studio" className={`${s.section} ${s.wallLight}`} aria-labelledby="studio-title">
      <div className={`${s.inner} ${styles.layout}`}>
        <div>
          <h2 id="studio-title" className={s.title}>{dict.studio.title}</h2>
          <p className={s.lede}>{dict.studio.body}</p>
          <p className={styles.founder}>{dict.studio.founder}</p>
          <p className={styles.links}>
            <a href="https://github.com/LumiVerseHR" rel="me noopener" target="_blank">GitHub</a>
            <a href="https://www.linkedin.com/company/lumiversehr" rel="me noopener" target="_blank">LinkedIn</a>
          </p>
        </div>
        <ul className={styles.principles}>
          {dict.studio.principles.map((p) => (
            <li key={p.title} className={styles.principle}>
              <span className={styles.dash} aria-hidden />
              <div>
                <h3 className={styles.pTitle}>{p.title}</h3>
                <p className={styles.pBody}>{p.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
