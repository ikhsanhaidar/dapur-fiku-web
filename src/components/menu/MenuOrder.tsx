"use client";

import { useCallback, useEffect, useMemo, useState, type MouseEvent } from "react";
import type { Menu, Site } from "@/lib/content";
import { availableDates, formatDateLong, type DateRules } from "@/lib/dates";
import { buildMessage, orderLines, problems, setQty, totals, waUrl } from "@/lib/order";
import { DateChips } from "./DateChips";
import { FulfillmentField } from "./FulfillmentField";
import { OrderBar } from "./OrderBar";
import { ProductCard } from "./ProductCard";
import styles from "./menu.module.css";
import { useOrderState } from "./useOrderState";

const REFRESH_MS = 60_000;

export function MenuOrder({ menu, site }: { menu: Menu; site: Site }) {
  const rules: DateRules = useMemo(
    () => ({ cutoffTime: site.cutoffTime, maxDaysAhead: site.maxDaysAhead, closedDates: site.closedDates }),
    [site.cutoffTime, site.maxDaysAhead, site.closedDates],
  );

  // Tanggal dihitung di browser (bukan saat build) dan diperbarui tiap menit supaya cutoff tetap akurat.
  const [dates, setDates] = useState<string[] | null>(null);
  const refreshDates = useCallback(() => {
    const next = availableDates(new Date(), rules);
    setDates((prev) => (prev && prev.join() === next.join() ? prev : next));
    return next;
  }, [rules]);
  useEffect(() => {
    // Jam hanya boleh dibaca setelah mount (render server tidak boleh memakai waktu sekarang).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshDates();
    const timer = setInterval(refreshDates, REFRESH_MS);
    return () => clearInterval(timer);
  }, [refreshDates]);

  const [order, update] = useOrderState(menu.products, dates);
  const [category, setCategory] = useState<string | null>(null);

  const lines = orderLines(order, menu.products);
  const sum = totals(lines);
  const missing = problems(order, lines);
  const href = missing.length === 0 ? waUrl(site.whatsapp, buildMessage(order, lines)) : null;

  // Daftar tanggal diperbarui tiap menit; saat kirim, cek ulang supaya tanggal yang baru lewat cutoff tidak terkirim.
  const confirmDateStillOpen = (event: MouseEvent<HTMLAnchorElement>) => {
    if (order.date && !refreshDates().includes(order.date)) event.preventDefault();
  };

  const visible = category ? menu.products.filter((p) => p.category === category) : menu.products;
  const cutoffLabel = site.cutoffTime.replace(":", ".");
  const firstDate = dates?.[0];

  return (
    <>
      <div className={styles.cutoffStrip}>
        <span className="label">
          {dates === null
            ? `PO ditutup pukul ${cutoffLabel}, H-1`
            : firstDate
              ? `PO untuk ${formatDateLong(firstDate).split(",")[0]} tutup pukul ${cutoffLabel}`
              : "PO sedang tutup"}
        </span>
      </div>

      <div className={styles.content}>
        <h1 className={styles.title}>
          Menu <em>PO.</em>
        </h1>

        <div className={styles.filters} role="group" aria-label="Kategori">
          {[{ id: null, label: "Semua" }, ...menu.categories].map((c) => (
            <button
              key={c.id ?? "semua"}
              type="button"
              aria-pressed={category === c.id}
              className={styles.filter}
              onClick={() => setCategory(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <ul className={styles.list} aria-label="Daftar menu">
          {visible.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              quantities={order.quantities}
              isFull={order.date !== null && product.fullDates.includes(order.date)}
              onStep={(key, delta) => update((s) => setQty(s, key, (s.quantities[key] ?? 0) + delta))}
            />
          ))}
        </ul>

        <section className={styles.details} aria-label="Detail pesanan">
          <DateChips dates={dates} value={order.date} onChange={(date) => update((s) => ({ ...s, date }))} />
          <FulfillmentField
            site={site}
            fulfillment={order.fulfillment}
            address={order.address}
            name={order.name}
            onFulfillment={(fulfillment) => update((s) => ({ ...s, fulfillment }))}
            onAddress={(address) => update((s) => ({ ...s, address }))}
            onName={(name) => update((s) => ({ ...s, name }))}
          />
        </section>
      </div>

      <OrderBar
        itemCount={sum.itemCount}
        total={sum.total}
        packaging={sum.packaging}
        problem={missing[0]}
        href={href}
        onSend={confirmDateStillOpen}
      />
    </>
  );
}
