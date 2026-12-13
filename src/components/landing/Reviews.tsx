import type { Review } from "@/lib/content";
import styles from "./landing.module.css";

export function Reviews({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) return null;
  return (
    <section className={styles.section}>
      <h2 className="eyebrow">Kata pelanggan</h2>
      {reviews.map((r) => (
        <figure key={`${r.name}-${r.text}`} className={styles.review}>
          <blockquote>“{r.text}”</blockquote>
          <figcaption className="label">{r.name}</figcaption>
        </figure>
      ))}
    </section>
  );
}
