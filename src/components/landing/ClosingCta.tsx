"use client";

import Link from "next/link";
import type { Site } from "@/lib/content";
import { track } from "@/lib/analytics";
import { waUrl } from "@/lib/order";
import styles from "./landing.module.css";

export function ClosingCta({ site }: { site: Site }) {
  return (
    <section className={`${styles.section} ${styles.mustard} ${styles.center} ${styles.closing} on-mustard`}>
      <h2 className={styles.h2Big}>
        Apa pun acaranya, <em>ada hidangannya.</em>
      </h2>
      <div className={styles.stack}>
        <Link href="/menu" className="btn btn-primary">
          Pre-order sekarang
        </Link>
        <a
          className="btn btn-outline"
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
