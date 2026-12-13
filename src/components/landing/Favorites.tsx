import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/content";
import { formatRupiah } from "@/lib/money";
import styles from "./landing.module.css";

export function Favorites({ products }: { products: Product[] }) {
  if (products.length === 0) return null;
  return (
    <section className={styles.favorites} aria-label="Menu favorit">
      {products.slice(0, 2).map((p) => (
        <Link key={p.id} href="/menu" className={styles.favorite}>
          <div className={styles.favoritePhoto}>
            {p.image ? (
              <Image src={p.image} alt="" fill sizes="(max-width: 520px) 50vw, 260px" />
            ) : (
              <span aria-hidden="true">{p.name.charAt(0)}</span>
            )}
          </div>
          <div className={styles.favoriteText}>
            <span className={styles.favoriteName}>{p.name}</span>
            <span className={styles.menuPrice}>mulai {formatRupiah(Math.min(...p.sizes.map((s) => s.price)))}</span>
          </div>
        </Link>
      ))}
    </section>
  );
}
