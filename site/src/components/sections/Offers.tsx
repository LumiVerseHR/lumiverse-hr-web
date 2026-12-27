import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { fixedPackages, inGroup, priceLine, priceParts } from "@/content/packages.mjs";
import { packagesCopy } from "@/content/pricing-i18n.mjs";
import type { Packaged } from "@/components/packages/PackageCard";
import { Icon } from "@/components/icons/Icon";
import s from "./sections.module.css";
import services from "./Services.module.css";
import styles from "./Offers.module.css";

// Everything we sell, on the homepage: the three ways in, then the fixed-price packages as a price
// list. The details live on /services, /pricing and each package's page.
export function Offers({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const ways = inGroup("engagement") as Packaged[];
  return (
    <section id="services" className={`${s.section} ${s.wallLight}`} aria-labelledby="services-title">
      <div className={s.inner}>
        <header className={s.head}>
          <h2 id="services-title" className={s.title}>{dict.services.title}</h2>
          <p className={s.lede}>{`${dict.services.lede} ${packagesCopy[lang].vatNote}`}</p>
        </header>
        <div className={services.offers}>
          {ways.map((offer) => {
            const p = priceParts(offer.price, lang);
            return (
              <article key={offer.id} className={services.offer}>
                <h3 className={services.name}>{offer[lang].name}</h3>
                <p className={styles.price}>
                  {p.lead && <span>{p.lead} </span>}
                  <strong>{p.amount}</strong>
                  <span> {p.unit}</span>
                </p>
                <p className={services.summary}>{offer[lang].summary}</p>
              </article>
            );
          })}
        </div>
        <a href={localePath(lang, "/services")} className={`${s.arrowLink} ${services.more}`}>
          {dict.services.how}
          <Icon name="arrow-right" size={16} />
        </a>

        <h3 id="packages" className={styles.listTitle}>{dict.services.fixedTitle}</h3>
        <ul className={styles.list}>
          {(fixedPackages as Packaged[]).map((pkg) => (
            <li key={pkg.id}>
              <a href={localePath(lang, `/packages/${pkg.id}`)} className={styles.row}>
                <span className={styles.name}>{pkg[lang].name}</span>
                <span className={styles.amount}>{priceLine(pkg.price, lang)}</span>
                <span className={styles.delivery}>{pkg.pack.delivery[lang]}</span>
              </a>
            </li>
          ))}
        </ul>
        <a href={localePath(lang, "/pricing")} className={`${s.arrowLink} ${services.more}`}>
          {dict.services.more}
          <Icon name="arrow-right" size={16} />
        </a>
      </div>
    </section>
  );
}
