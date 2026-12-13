import type { MouseEvent } from "react";
import { track } from "@/lib/analytics";
import { formatRupiah } from "@/lib/money";
import styles from "./menu.module.css";

export function OrderBar({
  itemCount,
  total,
  packaging,
  problem,
  href,
  onSend,
}: {
  itemCount: number;
  total: number;
  packaging: number;
  problem: string | undefined;
  href: string | null;
  onSend: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <div className={styles.bar}>
      <div className={styles.barSummary}>
        <span className={styles.barTotal}>
          {itemCount} item · {formatRupiah(total)}
        </span>
        {packaging > 0 && <span className={styles.hint}>termasuk kemasan {formatRupiah(packaging)}</span>}
      </div>
      <p className={styles.barProblem} aria-live="polite">
        {problem}
      </p>
      {href ? (
        <a
          className="btn btn-primary"
          href={href}
          target="_blank"
          rel="noopener"
          onClick={(event) => {
            onSend(event);
            if (!event.defaultPrevented) track("kirim_whatsapp");
          }}
        >
          Kirim ke WhatsApp
        </a>
      ) : (
        <button type="button" className={`btn btn-primary ${styles.barDisabled}`} aria-disabled="true">
          Kirim ke WhatsApp
        </button>
      )}
    </div>
  );
}
