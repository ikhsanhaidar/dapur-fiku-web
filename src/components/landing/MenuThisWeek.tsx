import type { Menu } from "@/lib/content";
import { formatRupiah } from "@/lib/money";
import styles from "./landing.module.css";

export function MenuThisWeek({ menu }: { menu: Menu }) {
  return (
    <section className={styles.section}>
      <span className="eyebrow">Bisa dipesan untuk tanggal mana pun</span>
      <h2 className={styles.h2}>
        Menu <em>minggu ini.</em>
      </h2>
      <div className={styles.menuBox}>
        {menu.categories.map((category) => {
          const products = menu.products.filter((p) => p.category === category.id);
          if (products.length === 0) return null;
          return (
            <div key={category.id} className={styles.menuGroup}>
              <h3 className={`label ${styles.menuGroupTitle}`}>{category.label}</h3>
              <ul>
                {products.map((p) => (
                  <li key={p.id}>
                    <span className={styles.menuName}>{p.name}</span>
                    <span className={styles.menuPrice}>mulai {formatRupiah(Math.min(...p.sizes.map((s) => s.price)))}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
