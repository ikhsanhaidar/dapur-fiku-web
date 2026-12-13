"use client";

import Image from "next/image";
import type { Site } from "@/lib/content";
import { track } from "@/lib/analytics";
import { waUrl } from "@/lib/order";
import styles from "./landing.module.css";

export function Events({ site }: { site: Site }) {
  return (
    <section className={`${styles.mustard} on-mustard`}>
      {site.events.image && (
        <div className={styles.eventsPhoto}>
          <Image src={site.events.image} alt="" fill sizes="(max-width: 520px) 100vw, 520px" />
        </div>
      )}
      <div className={styles.section}>
        <span className="eyebrow">Pesanan acara &amp; hampers</span>
        <h2 className={styles.h2}>
          Acaramu. Tamumu. <em>Hidangan dari kami.</em>
        </h2>
        <p className={styles.body}>{site.events.text}</p>
        <a
          className="btn btn-primary"
          href={waUrl(site.whatsapp, site.events.whatsappGreeting)}
          target="_blank"
          rel="noopener"
          onClick={() => track("pesan_acara")}
        >
          Pesan untuk acara
        </a>
      </div>
    </section>
  );
}
