import Image from "next/image";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { alsoOnHome, flagships, imageFor, type Flagship } from "@/content/work";
import { Icon } from "@/components/icons/Icon";
import s from "./sections.module.css";
import styles from "./Flagships.module.css";

// `bare` drops the heading when the page's own h1 already says it; `only` picks the exhibits, in its order;
// `teaser` is the homepage's version: its own heading, six more projects as
// small prints, and a link to the full work page.
export function Flagships({
  lang,
  dict,
  bare = false,
  only,
  teaser = false,
}: {
  lang: Locale;
  dict: Dictionary;
  bare?: boolean;
  only?: Flagship["id"][];
  teaser?: boolean;
}) {
  const shown = only ? only.map((id) => flagships.find((f) => f.id === id)!) : flagships;
  // Bare, the items sit right under the page's h1, so they step up to h2.
  const Name = bare ? "h2" : "h3";
  return (
    <section
      id={bare ? undefined : "work"}
      className={`${s.section} ${s.wallLight} ${bare ? s.tight : ""}`}
      aria-labelledby={bare ? "page-title" : "work-title"}
    >
      <div className={s.inner}>
        {!bare && (
          <header className={s.head}>
            <h2 id="work-title" className={s.title}>{teaser ? dict.flagships.teaserTitle : dict.flagships.title}</h2>
            <p className={s.lede}>{teaser ? dict.flagships.teaserLede : dict.flagships.lede}</p>
          </header>
        )}
        <div className={styles.exhibits} data-count={shown.length}>
          {shown.map((f, i) => (
            <article key={f.id} id={f.id === "air-laser" ? "research" : undefined} className={styles.exhibit}>
              <a href={localePath(lang, `/${f.slug}`)} className={styles.frame} aria-label={`${f.name}: ${dict.flagships.open}`}>
                <Image
                  src={imageFor(f.image, lang)}
                  alt={f.alt[lang]}
                  fill
                  sizes="(max-width: 900px) 92vw, 30vw"
                  className={styles.shot}
                  priority={bare && i === 0}
                />
              </a>
              <div className={styles.label}>
                <Name className={styles.name}>
                  <a href={localePath(lang, `/${f.slug}`)}>{f.name}</a>
                </Name>
                <p className={styles.kind}>{f.kind[lang]}</p>
                <p className={styles.stat}>
                  <span className={styles.value}>{f.stat.value}</span>
                  <span className={styles.unit}>{f.stat.unit[lang]}</span>
                </p>
                <p className={styles.summary}>{f.summary[lang]}</p>
                <a href={localePath(lang, `/${f.slug}`)} className={s.arrowLink}>
                  {dict.flagships.open}
                  <Icon name="arrow-right" size={16} />
                </a>
              </div>
            </article>
          ))}
        </div>
        {teaser && (
          <ul className={styles.also}>
            {alsoOnHome.map((item) => (
              <li key={item.slug}>
                <a href={localePath(lang, `/${item.slug}`)} className={styles.small}>
                  <span className={`${styles.frame} ${styles.smallFrame}`}>
                    <Image src={imageFor(item.image, lang)} alt="" fill sizes="(max-width: 960px) 46vw, 30vw" className={styles.shot} />
                  </span>
                  <span className={styles.smallName}>{item.name}</span>
                  <span className={styles.line}>{item.line[lang]}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        {teaser && (
          <a href={localePath(lang, "/work")} className={`${s.arrowLink} ${styles.more}`}>
            {dict.flagships.all}
            <Icon name="arrow-right" size={16} />
          </a>
        )}
      </div>
    </section>
  );
}
