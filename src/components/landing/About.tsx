import Image from "next/image";
import type { Site } from "@/lib/content";
import styles from "./landing.module.css";

export function About({ about }: { about: Site["about"] }) {
  return (
    <section className={`${styles.section} ${styles.center}`}>
      <Image src="/logo-dapur-fiku.png" alt="" width={140} height={140} className={styles.aboutLogo} />
      <span className="eyebrow">Tentang kami</span>
      <h2 className={styles.h2Small}>{about.title}</h2>
      <p className={styles.body}>{about.story}</p>
    </section>
  );
}
