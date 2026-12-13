import { describe, expect, it } from "vitest";
import { emptyOrder } from "@/lib/order";
import { menu } from "@/test/fixtures";
import { sanitize } from "./useOrderState";

const allowed = ["2026-12-19", "2026-12-20"];

describe("sanitize", () => {
  it("returns an empty order for missing or broken data", () => {
    expect(sanitize(null, menu.products, allowed)).toEqual(emptyOrder);
    expect(sanitize("bukan objek", menu.products, allowed)).toEqual(emptyOrder);
    expect(sanitize({ quantities: "rusak" }, menu.products, allowed)).toEqual(emptyOrder);
  });

  it("drops unknown items and clamps quantities", () => {
    const state = sanitize(
      { quantities: { "hilang:x": 2, "nastar:besar": 500, "jus:1l": -3, "nastar:kecil": 2 } },
      menu.products,
      allowed,
    );
    expect(state.quantities).toEqual({ "nastar:besar": 99, "nastar:kecil": 2 });
  });

  it("resets a date that is no longer available and keeps one that is", () => {
    expect(sanitize({ date: "2026-12-18" }, menu.products, allowed).date).toBeNull();
    expect(sanitize({ date: "2026-12-20" }, menu.products, allowed).date).toBe("2026-12-20");
  });

  it("keeps valid text fields and fulfillment", () => {
    const state = sanitize(
      { fulfillment: "delivery", address: "Jl. Melati", name: "Rina" },
      menu.products,
      allowed,
    );
    expect(state).toMatchObject({ fulfillment: "delivery", address: "Jl. Melati", name: "Rina" });
    expect(sanitize({ fulfillment: "terbang" }, menu.products, allowed).fulfillment).toBe("pickup");
  });
});
