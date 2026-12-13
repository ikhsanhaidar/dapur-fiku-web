import { z } from "zod";
import siteJson from "../../data/site.json";
import menuJson from "../../data/menu.json";
import faqJson from "../../data/faq.json";
import reviewsJson from "../../data/reviews.json";

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD")
  .refine((s) => {
    const d = new Date(`${s}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
  }, "Tanggal tidak valid");

const rupiah = z.int().positive();

const sizeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  price: rupiah,
  packagingFee: z.int().nonnegative().optional(),
});

const productSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: z.string().min(1),
  description: z.string(),
  image: z.string().min(1).nullable(),
  featured: z.boolean(),
  fullDates: z.array(isoDate),
  sizes: z
    .array(sizeSchema)
    .min(1, "Setiap produk butuh minimal 1 ukuran")
    .refine((sizes) => new Set(sizes.map((s) => s.id)).size === sizes.length, "ID ukuran harus unik"),
  placeholder: z.boolean().optional(),
});

const menuSchema = z
  .object({
    categories: z.array(z.object({ id: z.string().min(1), label: z.string().min(1) })).min(1),
    products: z.array(productSchema).min(1),
  })
  .superRefine((menu, ctx) => {
    const categoryIds = new Set(menu.categories.map((c) => c.id));
    const seen = new Set<string>();
    menu.products.forEach((p, i) => {
      if (!categoryIds.has(p.category)) {
        ctx.addIssue({ code: "custom", path: ["products", i, "category"], message: `Kategori "${p.category}" tidak ada` });
      }
      if (seen.has(p.id)) {
        ctx.addIssue({ code: "custom", path: ["products", i, "id"], message: `ID produk "${p.id}" dobel` });
      }
      seen.add(p.id);
    });
  });

const siteSchema = z.object({
  placeholder: z.boolean().optional(),
  name: z.string().min(1),
  categoryLabel: z.string().min(1),
  whatsapp: z.string().regex(/^62\d{8,13}$/, "Nomor WhatsApp harus berformat 62xxxxxxxxxx"),
  instagram: z.url(),
  address: z.string().min(1),
  mapsUrl: z.url(),
  mapsEmbedUrl: z.url().optional(),
  pickupHours: z.string().min(1),
  cutoffTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Jam cutoff harus HH:mm"),
  maxDaysAhead: z.int().min(1).max(60),
  closedDates: z.array(isoDate),
  heroLine: z.string().min(1),
  whyPreorder: z.array(z.object({ title: z.string().min(1), text: z.string().min(1) })),
  about: z.object({ title: z.string().min(1), story: z.string().min(1) }),
  events: z.object({
    text: z.string().min(1),
    whatsappGreeting: z.string().min(1),
    image: z.string().min(1).nullable(),
  }),
  askGreeting: z.string().min(1),
});

const faqSchema = z.array(
  z.object({ q: z.string().min(1), a: z.string().min(1), placeholder: z.boolean().optional() }),
);

const reviewsSchema = z.array(z.object({ name: z.string().min(1), text: z.string().min(1) }));

const contentSchema = z.object({
  site: siteSchema,
  menu: menuSchema,
  faq: faqSchema,
  reviews: reviewsSchema,
});

export type Content = z.infer<typeof contentSchema>;
export type Site = Content["site"];
export type Menu = Content["menu"];
export type Product = Menu["products"][number];
export type Size = Product["sizes"][number];
export type Category = Menu["categories"][number];
export type Faq = Content["faq"][number];
export type Review = Content["reviews"][number];

export function parseContent(raw: unknown): Content {
  return contentSchema.parse(raw);
}

let cached: Content | undefined;

export function getContent(): Content {
  cached ??= parseContent({ site: siteJson, menu: menuJson, faq: faqJson, reviews: reviewsJson });
  return cached;
}

/** Nomor contoh di data awal; pesanan ke nomor ini akan nyasar. */
export const SAMPLE_WHATSAPP = "6281234567890";
const SAMPLE_TEXT = /\bcontoh\b/i;

/** Semua teks yang masih berisi kata "contoh", dengan path yang bisa dicari di folder data/. */
function sampleTexts(value: unknown, path: string, found: string[]): void {
  if (typeof value === "string") {
    if (SAMPLE_TEXT.test(value)) found.push(path);
  } else if (Array.isArray(value)) {
    value.forEach((item, i) => {
      const id = item && typeof item === "object" && "id" in item ? String(item.id) : String(i);
      sampleTexts(item, `${path}[${id}]`, found);
    });
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) sampleTexts(child, `${path}.${key}`, found);
  }
}

export function findPlaceholders(c: Content): string[] {
  const found: string[] = [];
  if (c.site.placeholder) found.push("site");
  for (const p of c.menu.products) if (p.placeholder) found.push(`menu.products[${p.id}]`);
  c.faq.forEach((f, i) => {
    if (f.placeholder) found.push(`faq[${i}]`);
  });
  if (c.site.whatsapp === SAMPLE_WHATSAPP) found.push("site.whatsapp");
  sampleTexts(c.site, "site", found);
  sampleTexts(c.menu, "menu", found);
  sampleTexts(c.faq, "faq", found);
  sampleTexts(c.reviews, "reviews", found);
  return found;
}
