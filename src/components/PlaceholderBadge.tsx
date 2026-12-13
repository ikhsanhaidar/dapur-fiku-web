import styles from "./shared.module.css";

export function PlaceholderBadge({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <span className={styles.badge} title="Data contoh, belum dari owner">
      CONTOH
    </span>
  );
}
