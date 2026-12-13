import type { Faq as FaqItem } from "@/lib/content";
import { PlaceholderBadge } from "../PlaceholderBadge";
import styles from "./landing.module.css";

export function Faq({ items }: { items: FaqItem[] }) {
  if (items.length === 0) return null;
  return (
    <section className={`${styles.section} ${styles.dark} on-green`}>
      <h2 className={styles.h2Small}>
        Tanya-<em>tanya</em>
      </h2>
      <div className={styles.faq}>
        {items.map((item) => (
          <details key={item.q}>
            <summary className="label">{item.q}</summary>
            <p>
              {item.a} <PlaceholderBadge show={Boolean(item.placeholder)} />
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
