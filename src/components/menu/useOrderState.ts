import { useCallback, useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/content";
import { emptyOrder, itemKey, MAX_QTY, type OrderState } from "@/lib/order";

export const STORAGE_KEY = "dapurfiku-order-v1";
export const MAX_NAME_LENGTH = 80;
export const MAX_ADDRESS_LENGTH = 300;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Pesanan yang disimpan di browser bisa usang atau rusak: ambil hanya yang masih berlaku. */
export function sanitize(saved: unknown, products: Product[], allowedDates: string[]): OrderState {
  if (!isRecord(saved)) return emptyOrder;

  const knownKeys = new Set(products.flatMap((p) => p.sizes.map((s) => itemKey(p.id, s.id))));
  const quantities: Record<string, number> = {};
  if (isRecord(saved.quantities)) {
    for (const [key, raw] of Object.entries(saved.quantities)) {
      const qty = Math.min(Math.trunc(Number(raw)), MAX_QTY);
      if (knownKeys.has(key) && Number.isFinite(qty) && qty > 0) quantities[key] = qty;
    }
  }

  const text = (value: unknown, max: number) => (typeof value === "string" ? value.slice(0, max) : "");

  return {
    quantities,
    date: typeof saved.date === "string" && allowedDates.includes(saved.date) ? saved.date : null,
    fulfillment: saved.fulfillment === "delivery" ? "delivery" : "pickup",
    address: text(saved.address, MAX_ADDRESS_LENGTH),
    name: text(saved.name, MAX_NAME_LENGTH),
  };
}

function readSaved(): unknown {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
  } catch {
    return null;
  }
}

/**
 * State pesanan yang bertahan saat pelanggan kembali dari WhatsApp.
 * `allowedDates` bernilai null sampai tanggal dihitung di browser; pesanan tersimpan baru dibaca setelahnya.
 */
export function useOrderState(
  products: Product[],
  allowedDates: string[] | null,
): [OrderState, (updater: (state: OrderState) => OrderState) => void] {
  const [state, setState] = useState<OrderState>(emptyOrder);
  const restored = useRef(false);

  useEffect(() => {
    if (!allowedDates) return;
    if (!restored.current) {
      restored.current = true;
      setState(sanitize(readSaved(), products, allowedDates));
      return;
    }
    setState((s) => (s.date && !allowedDates.includes(s.date) ? { ...s, date: null } : s));
  }, [allowedDates, products]);

  useEffect(() => {
    if (!restored.current) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Penyimpanan penuh atau diblokir: pesanan tetap jalan, hanya tidak diingat.
    }
  }, [state]);

  const update = useCallback((updater: (s: OrderState) => OrderState) => setState(updater), []);
  return [state, update];
}
