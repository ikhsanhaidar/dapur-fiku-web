import Image from "next/image";
import type { Product } from "@/lib/content";
import { formatRupiah } from "@/lib/money";
import { itemKey, MAX_QTY } from "@/lib/order";
import { PlaceholderBadge } from "../PlaceholderBadge";
import styles from "./menu.module.css";

export function ProductCard({
  product,
  quantities,
  isFull,
  onStep,
}: {
  product: Product;
  quantities: Record<string, number>;
  isFull: boolean;
  onStep: (key: string, delta: 1 | -1) => void;
}) {
  return (
    <li className={`${styles.card} ${isFull ? styles.cardFull : ""}`}>
      <div className={styles.photo}>
        {product.image ? (
          <Image src={product.image} alt={product.name} fill sizes="96px" />
        ) : (
          <span aria-hidden="true">{product.name.charAt(0)}</span>
        )}
      </div>
      <div className={styles.cardBody}>
        <h3 className={styles.productName}>{product.name}</h3>
        <PlaceholderBadge show={Boolean(product.placeholder)} />
        {product.description && <p className={styles.description}>{product.description}</p>}
        {isFull && (
          <p className={styles.fullNote}>
            <span className={styles.fullStamp}>Penuh</span> Kuota tanggal ini habis. Pilih tanggal lain.
          </p>
        )}
        <ul className={styles.sizes}>
          {product.sizes.map((size) => {
            const key = itemKey(product.id, size.id);
            const qty = quantities[key] ?? 0;
            const name = `${product.name} ${size.label}`;
            return (
              <li key={size.id} className={styles.sizeRow}>
                <div className={styles.sizeInfo}>
                  <span className={styles.sizeLabel}>{size.label}</span>
                  <span className={styles.price}>
                    {formatRupiah(size.price)}
                    {size.packagingFee ? (
                      <span className={styles.packaging}> + kemasan {formatRupiah(size.packagingFee)}</span>
                    ) : null}
                  </span>
                </div>
                <div className={styles.stepper}>
                  <button
                    type="button"
                    aria-label={`Kurangi ${name}`}
                    disabled={qty === 0}
                    onClick={() => onStep(key, -1)}
                  >
                    −
                  </button>
                  <output aria-label={`Jumlah ${name}`}>{qty}</output>
                  <button
                    type="button"
                    aria-label={`Tambah ${name}`}
                    disabled={isFull || qty >= MAX_QTY}
                    onClick={() => onStep(key, 1)}
                  >
                    +
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}
