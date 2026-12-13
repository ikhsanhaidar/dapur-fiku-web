import { describe, expect, it } from "vitest";
import site from "../../data/site.json";
import menu from "../../data/menu.json";
import faq from "../../data/faq.json";
import reviews from "../../data/reviews.json";
import { findPlaceholders, parseContent } from "./content";

// Data mentah sengaja diubah bebas untuk menguji validasi.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Raw = any;
const sample = (): Raw => structuredClone({ site, menu, faq, reviews });

describe("parseContent", () => {
  it("accepts the sample data", () => {
    expect(() => parseContent(sample())).not.toThrow();
  });

  it("rejects bad whatsapp", () => {
    const raw = sample();
    raw.site.whatsapp = "081234567890";
    expect(() => parseContent(raw)).toThrow();
  });

  it("rejects non-integer or non-positive price", () => {
    const a = sample();
    a.menu.products[0].sizes[0].price = 1500.5;
    expect(() => parseContent(a)).toThrow();
    const b = sample();
    b.menu.products[0].sizes[0].price = 0;
    expect(() => parseContent(b)).toThrow();
  });

  it("rejects product without sizes", () => {
    const raw = sample();
    raw.menu.products[0].sizes = [];
    expect(() => parseContent(raw)).toThrow();
  });

  it("rejects bad dates and cutoff", () => {
    const a = sample();
    a.site.closedDates = ["2026-13-01"];
    expect(() => parseContent(a)).toThrow();
    const b = sample();
    b.menu.products[0].fullDates = ["20-12-2026"];
    expect(() => parseContent(b)).toThrow();
    const c = sample();
    c.site.cutoffTime = "25:00";
    expect(() => parseContent(c)).toThrow();
  });

  it("rejects product whose category is not in categories", () => {
    const raw = sample();
    raw.menu.products[0].category = "tidak-ada";
    expect(() => parseContent(raw)).toThrow();
  });

  it("rejects duplicate product ids and duplicate size ids", () => {
    const a = sample();
    a.menu.products[1].id = a.menu.products[0].id;
    expect(() => parseContent(a)).toThrow();
    const b = sample();
    b.menu.products[0].sizes[1].id = b.menu.products[0].sizes[0].id;
    expect(() => parseContent(b)).toThrow();
  });
});

describe("findPlaceholders", () => {
  it("lists every placeholder in the sample data", () => {
    const found = findPlaceholders(parseContent(sample()));
    expect(found).toContain("site");
    for (const p of menu.products) expect(found).toContain(`menu.products[${p.id}]`);
    faq.forEach((_, i) => expect(found).toContain(`faq[${i}]`));
  });

  it("returns nothing when no placeholder flags remain", () => {
    const raw = sample();
    delete raw.site.placeholder;
    raw.menu.products.forEach((p: Raw) => delete p.placeholder);
    raw.faq.forEach((f: Raw) => delete f.placeholder);
    expect(findPlaceholders(parseContent(raw))).toEqual([]);
  });
});
