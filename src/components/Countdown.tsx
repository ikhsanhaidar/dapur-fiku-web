"use client";

import { useEffect, useState } from "react";
import { formatDateLong, nextDeadline, type DateRules } from "@/lib/dates";
import styles from "./landing/landing.module.css";

const TICK_MS = 30_000;

function remaining(ms: number): string {
  const minutes = Math.max(0, Math.floor(ms / 60_000));
  return `${Math.floor(minutes / 60)}j ${minutes % 60}m`;
}

export function Countdown({ rules }: { rules: DateRules }) {
  // Jam dibaca hanya di browser, setelah mount: render server tidak boleh memakai waktu sekarang.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, TICK_MS);
    return () => clearInterval(timer);
  }, []);

  const next = now === null ? undefined : nextDeadline(new Date(now), rules);

  return (
    <div className={styles.countdown} role="timer" aria-live="off">
      {next === null ? (
        <span className="label">PO sedang tutup</span>
      ) : (
        <>
          <span className="label">
            {next ? `PO untuk ${formatDateLong(next.date).split(",")[0]} tutup dalam` : "PO tutup dalam"}
          </span>
          <span className={styles.countdownValue}>{next && now !== null ? remaining(next.deadline.getTime() - now) : "—"}</span>
        </>
      )}
    </div>
  );
}
