import styles from "./shared.module.css";

export function Ticker({ items }: { items: string[] }) {
  return (
    <div className={styles.ticker}>
      <p className="sr-only">{items.join(". ")}</p>
      <div className={styles.tickerTrack} aria-hidden="true">
        {[...items, ...items].map((item, i) => (
          <span key={i}>✺ {item}</span>
        ))}
      </div>
    </div>
  );
}
