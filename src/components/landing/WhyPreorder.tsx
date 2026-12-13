import type { Site } from "@/lib/content";
import styles from "./landing.module.css";

export function WhyPreorder({ items }: { items: Site["whyPreorder"] }) {
  return (
    <section className={`${styles.section} ${styles.dark} on-green`}>
      <span className="eyebrow">Kenapa pre-order</span>
      <h2 className={styles.h2}>
        Nggak ada stok <em>sisa kemarin.</em>
      </h2>
      <ol className={styles.numbered}>
        {items.map((item, i) => (
          <li key={item.title}>
            <span className={styles.number}>{String(i + 1).padStart(2, "0")}</span>
            <div>
              <span className={`label ${styles.itemTitle}`}>{item.title}</span>
              <p>{item.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
