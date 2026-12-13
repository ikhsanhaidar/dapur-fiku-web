import { describe, expect, it } from "vitest";
import type { Product } from "./content";
import {
  buildMessage,
  emptyOrder,
  itemKey,
  MAX_QTY,
  orderLines,
  problems,
  setQty,
  totals,
  waUrl,
  type OrderState,
} from "./order";

const nastar: Product = {
  id: "nastar",
  name: "Nastar",
  category: "kue-kering",
  description: "",
  image: null,
  featured: false,
  fullDates: ["2026-12-21"],
  sizes: [
    { id: "kecil", label: "Toples kecil", price: 60000 },
    { id: "besar", label: "Toples besar", price: 85000, packagingFee: 3000 },
  ],
};
const jus: Product = {
  id: "jus",
  name: "Jus Mangga",
  category: "jus",
  description: "",
  image: null,
  featured: false,
  fullDates: [],
  sizes: [{ id: "1l", label: "Botol 1 L", price: 10000 }],
};
const products = [nastar, jus];

const order = (patch: Partial<OrderState> = {}): OrderState => ({
  ...emptyOrder,
  quantities: { [itemKey("jus", "1l")]: 1, [itemKey("nastar", "besar")]: 2 },
  date: "2026-12-20",
  name: "Rina",
  ...patch,
});

describe("orderLines", () => {
  it("follows menu order, skips unknown keys and zero quantities", () => {
    const lines = orderLines(
      order({
        quantities: {
          "hilang:x": 3,
          [itemKey("jus", "1l")]: 1,
          [itemKey("nastar", "kecil")]: 0,
          [itemKey("nastar", "besar")]: 2,
        },
      }),
      products,
    );
    expect(lines.map((l) => [l.product.id, l.size.id, l.qty])).toEqual([
      ["nastar", "besar", 2],
      ["jus", "1l", 1],
    ]);
  });
});

describe("totals", () => {
  it("adds packaging per unit", () => {
    expect(totals(orderLines(order(), products))).toEqual({
      itemCount: 3,
      subtotal: 180000,
      packaging: 6000,
      total: 186000,
    });
  });
});

describe("buildMessage", () => {
  it("pickup order matches the spec format", () => {
    const state = order();
    expect(buildMessage(state, orderLines(state, products))).toBe(
      [
        "Halo Dapur Fiku, saya mau PO:",
        "- Nastar (Toples besar) x 2",
        "- Jus Mangga (Botol 1 L) x 1",
        "Kemasan: Rp6.000",
        "Total: Rp186.000",
        "Tanggal: Minggu, 20 Desember 2026",
        "Ambil sendiri",
        "Nama: Rina",
        "(dari website)",
      ].join("\n"),
    );
  });

  it("omits the Kemasan line without packaging", () => {
    const state = order({ quantities: { [itemKey("jus", "1l")]: 2 } });
    const text = buildMessage(state, orderLines(state, products));
    expect(text).not.toContain("Kemasan");
    expect(text).toContain("Total: Rp20.000");
  });

  it("delivery order shows address on one line and the shipping note", () => {
    const state = order({ fulfillment: "delivery", address: "  Jl. Melati 5\nBekasi Timur " });
    const text = buildMessage(state, orderLines(state, products));
    expect(text).toContain("Diantar ke: Jl. Melati 5, Bekasi Timur");
    expect(text).toContain("Ongkir: dikonfirmasi owner");
    expect(text).not.toContain("Ambil sendiri");
    expect(text.split("\n").at(-1)).toBe("(dari website)");
  });

  it("trims the name", () => {
    const state = order({ name: "  Rina  " });
    expect(buildMessage(state, orderLines(state, products))).toContain("\nNama: Rina\n");
  });
});

describe("problems", () => {
  it("lists what an empty order is missing", () => {
    expect(problems(emptyOrder, [])).toEqual(["Pilih minimal 1 menu", "Pilih tanggal", "Isi nama pemesan"]);
  });

  it("treats whitespace-only name and address as empty", () => {
    const state = order({ name: "   ", fulfillment: "delivery", address: " \n " });
    const found = problems(state, orderLines(state, products));
    expect(found).toContain("Isi nama pemesan");
    expect(found).toContain("Isi alamat pengantaran");
  });

  it("does not ask for an address on pickup", () => {
    const state = order({ address: "" });
    expect(problems(state, orderLines(state, products))).not.toContain("Isi alamat pengantaran");
  });

  it("reports a product that is full on the chosen date", () => {
    const state = order({ date: "2026-12-21" });
    expect(problems(state, orderLines(state, products))).toEqual(["Nastar penuh di tanggal ini"]);
  });

  it("is empty for a complete order", () => {
    const state = order();
    expect(problems(state, orderLines(state, products))).toEqual([]);
  });
});

describe("waUrl", () => {
  it("round-trips special characters", () => {
    const text = "Halo\nNama: Rina & Co #1? 🍰\n(dari website)";
    const url = waUrl("6281234567890", text);
    expect(url.startsWith("https://wa.me/6281234567890?text=")).toBe(true);
    expect(new URL(url).searchParams.get("text")).toBe(text);
  });
});

describe("waUrl with broken text", () => {
  it("does not throw on a half-cut emoji and replaces it", () => {
    const text = "Nama: Rina \uD83C";
    expect(() => waUrl("6281234567890", text)).not.toThrow();
    expect(new URL(waUrl("6281234567890", text)).searchParams.get("text")).toBe("Nama: Rina �");
  });

  it("keeps whole emoji untouched", () => {
    expect(new URL(waUrl("6281234567890", "🍰 x 2")).searchParams.get("text")).toBe("🍰 x 2");
  });
});

describe("setQty", () => {
  const key = itemKey("jus", "1l");

  it("clamps to MAX_QTY", () => {
    expect(MAX_QTY).toBe(99);
    expect(setQty(emptyOrder, key, 150).quantities[key]).toBe(99);
  });

  it("removes the key at zero or below", () => {
    const withItem = setQty(emptyOrder, key, 2);
    expect(setQty(withItem, key, 0).quantities).not.toHaveProperty(key);
    expect(setQty(withItem, key, -1).quantities).not.toHaveProperty(key);
  });

  it("does not mutate the previous state", () => {
    setQty(emptyOrder, key, 3);
    expect(emptyOrder.quantities).toEqual({});
  });
});
