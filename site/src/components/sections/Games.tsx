import type { CSSProperties } from "react";
import Image from "next/image";
import { Icon } from "@/components/icons/Icon";
import { WorkClip } from "@/components/packages/WorkClip";
import { games } from "@/content/games";
import { localePath, type Locale } from "@/i18n/config";
import s from "./sections.module.css";
import styles from "./Games.module.css";

// Our games, each as one large framed exhibit in motion, with its facts and a few stills.
export function Games({ lang }: { lang: Locale }) {
  return games.map((game) => (
    <section key={game.id} id={game.id} className={`${s.section} ${s.tight}`} aria-labelledby={`${game.id}-title`}>
      <div className={s.inner}>
        <div className={styles.screen} style={{ "--ratio": `${game.video.width} / ${game.video.height}` } as CSSProperties}>
          <WorkClip src={game.video.src} poster={game.video.poster} label={game.video.alt[lang]} />
        </div>
        <div className={styles.label}>
          <div>
            <h2 id={`${game.id}-title`} className={styles.name}>{game.name}</h2>
            <p className={styles.kind}>{game.kind[lang]}</p>
          </div>
          <div>
            <p className={styles.summary}>{game.summary[lang]}</p>
            <div className={styles.actions}>
              <a className={styles.cta} href={game.action.href} target="_blank" rel="noopener">
                {game.action.label[lang]}
                <Icon name="arrow-right" size={18} />
              </a>
              {game.links.map((link) => (
                <a key={link.href} className={styles.link} href={link.external ? link.href : localePath(lang, link.href)} {...(link.external ? { target: "_blank", rel: "noopener" } : {})}>
                  {link.label[lang]}
                </a>
              ))}
            </div>
          </div>
        </div>
        <dl className={styles.facts}>
          {game.facts.map((fact) => (
            <div key={fact.value}>
              <dt>{fact.label[lang]}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
        <div className={styles.stills}>
          {game.stills.map((still) => (
            <figure key={still.src} className={styles.still}>
              <Image src={still.src} alt={still.alt[lang]} width={still.width} height={still.height} sizes="(max-width: 760px) 92vw, 46vw" />
              <figcaption>{still.caption[lang]}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  ));
}
