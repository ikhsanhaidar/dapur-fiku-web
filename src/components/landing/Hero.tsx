import Image from "next/image";
import Link from "next/link";
import type { Product, Site } from "@/lib/content";
import { Countdown } from "../Countdown";
import { PlaceholderBadge } from "../PlaceholderBadge";
import { Stamp } from "../Stamp";
import { AskWhatsApp } from "./AskWhatsApp";
import styles from "./landing.module.css";

export function Hero({ site, featured }: { site: Site; featured: Product | undefined }) {
  return (
    <>
      <section className={styles.heroIntro}>
        <span className="eyebrow">{site.categoryLabel} · Bekasi</span>
        <h1 className={styles.heroTitle}>
          Dibuat
          <br />
          <em>setelah</em>
          <br />
          kamu pesan.
        </h1>
      </section>
      <section className={styles.heroPhotoWrap}>
        <div className={styles.heroPhoto}>
          {featured?.image ? (
            <Image src={featured.image} alt={featured.name} fill sizes="(max-width: 520px) 100vw, 520px" priority />
          ) : (
            <Image src="/logo-dapur-fiku.png" alt="" width={220} height={220} priority className={styles.heroLogo} />
          )}
        </div>
        <div className={styles.heroStamp}>
          <Stamp ringText="Pre-order · dibuat setelah dipesan ·" center="PO" sub="H-1" label="Stempel: pre-order, dibuat setelah dipesan" />
        </div>
      </section>
      <section className={styles.heroCta}>
        <p className={styles.lead}>
          {site.heroLine} <PlaceholderBadge show={Boolean(site.placeholder)} />
        </p>
        <Countdown rules={{ cutoffTime: site.cutoffTime, maxDaysAhead: site.maxDaysAhead, closedDates: site.closedDates }} />
        <Link href="/menu" className="btn btn-primary">
          Lihat menu &amp; pre-order →
        </Link>
        <AskWhatsApp site={site} />
      </section>
    </>
  );
}
