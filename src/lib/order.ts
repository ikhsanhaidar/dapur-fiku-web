import type { Product, Size } from "./content";
import { formatDateLong } from "./dates";
import { formatRupiah } from "./money";

export type Fulfillment = "pickup" | "delivery";

export type OrderState = {
  quantities: Record<string, number>;
  date: string | null;
  fulfillment: Fulfillment;
  address: string;
  name: string;
};

export type OrderLine = { product: Product; size: Size; qty: number };

export const MAX_QTY = 99;

export const itemKey = (productId: string, sizeId: string): string => `${productId}:${sizeId}`;

export const emptyOrder: OrderState = {
  quantities: {},
  date: null,
  fulfillment: "pickup",
  address: "",
  name: "",
};

export function setQty(state: OrderState, key: string, qty: number): OrderState {
  const quantities = { ...state.quantities };
  const clamped = Math.min(Math.max(Math.trunc(qty), 0), MAX_QTY);
  if (clamped === 0) delete quantities[key];
  else quantities[key] = clamped;
  return { ...state, quantities };
}

export function orderLines(state: OrderState, products: Product[]): OrderLine[] {
  const lines: OrderLine[] = [];
  for (const product of products) {
    for (const size of product.sizes) {
      const qty = state.quantities[itemKey(product.id, size.id)] ?? 0;
      if (qty > 0) lines.push({ product, size, qty });
    }
  }
  return lines;
}

export function totals(lines: OrderLine[]): {
  itemCount: number;
  subtotal: number;
  packaging: number;
  total: number;
} {
  let itemCount = 0;
  let subtotal = 0;
  let packaging = 0;
  for (const { size, qty } of lines) {
    itemCount += qty;
    subtotal += size.price * qty;
    packaging += (size.packagingFee ?? 0) * qty;
  }
  return { itemCount, subtotal, packaging, total: subtotal + packaging };
}

function oneLine(text: string): string {
  return text
    .split(/\r?\n/)
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

export function problems(state: OrderState, lines: OrderLine[]): string[] {
  const found: string[] = [];
  if (lines.length === 0) found.push("Pilih minimal 1 menu");
  if (!state.date) found.push("Pilih tanggal");
  if (state.date) {
    const fullProducts = new Set<Product>();
    for (const { product } of lines) {
      if (product.fullDates.includes(state.date)) fullProducts.add(product);
    }
    for (const product of fullProducts) found.push(`${product.name} penuh di tanggal ini`);
  }
  if (!state.name.trim()) found.push("Isi nama pemesan");
  if (state.fulfillment === "delivery" && !oneLine(state.address)) found.push("Isi alamat pengantaran");
  return found;
}

export function buildMessage(state: OrderState, lines: OrderLine[]): string {
  const { packaging, total } = totals(lines);
  const rows = ["Halo Dapur Fiku, saya mau PO:"];
  for (const { product, size, qty } of lines) rows.push(`- ${product.name} (${size.label}) x ${qty}`);
  if (packaging > 0) rows.push(`Kemasan: ${formatRupiah(packaging)}`);
  rows.push(`Total: ${formatRupiah(total)}`);
  if (state.date) rows.push(`Tanggal: ${formatDateLong(state.date)}`);
  if (state.fulfillment === "delivery") {
    rows.push(`Diantar ke: ${oneLine(state.address)}`);
    rows.push("Ongkir: dikonfirmasi owner");
  } else {
    rows.push("Ambil sendiri");
  }
  rows.push(`Nama: ${state.name.trim()}`);
  rows.push("(dari website)");
  return rows.join("\n");
}

/** Emoji yang terpotong setengah (surrogate tunggal) membuat encodeURIComponent melempar error. */
function wellFormed(text: string): string {
  return Array.from(text, (ch) => (ch.length === 1 && ch >= "\uD800" && ch <= "\uDFFF" ? "\uFFFD" : ch)).join("");
}

export function waUrl(phone: string, text: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(wellFormed(text))}`;
}
