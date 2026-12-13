# Website Dapur Fiku Fase 1: Rencana Implementasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Website pelanggan dua halaman (landing dan menu) yang menyusun pesanan PO lalu mengirimnya ke WhatsApp owner sebagai satu pesan lengkap.

**Architecture:** Next.js App Router. Halaman di-render di server dari file JSON di `data/` yang divalidasi zod saat dimuat. Semua logika pesanan (tanggal WIB, total, validasi, teks pesan) berupa fungsi murni di `src/lib/` dan diuji unit. Halaman menu memakai satu komponen klien yang menyimpan state di `sessionStorage`. Tidak ada backend dan tidak ada API route.

**Tech Stack:** Next.js 16.5 (App Router, TypeScript), React, zod 4, Vitest 5 + @testing-library/react + jsdom, tsx (skrip cek konten), CSS Modules + variabel CSS, `next/font/google`, hosting Netlify.

**Spec:** `docs/superpowers/specs/2026-12-13-website-fase1-design.md`

## Global Constraints

- Semua teks antarmuka dalam bahasa Indonesia. `<html lang="id">`.
- Zona waktu bisnis Asia/Jakarta (WIB, UTC+7, tanpa DST). Logika tanggal tidak boleh bergantung pada zona waktu perangkat.
- Warna: `--green #1B3F12`, `--green-2 #2E6A1C`, `--mustard #E8A41C`, `--mustard-2 #D9951A`, `--cream #F7EEDB`, `--muted-on-green #DCD3BC`, `--muted #4A5A3C`. Latar krem bertekstur `radial-gradient(rgba(27,63,18,0.07) 1px, transparent 1.2px)` ukuran 7px.
- Font: Fraunces (judul, satu kata miring per judul), Fredoka 500/600 (label/tombol, kapital, letter-spacing 1–3px), Nunito 400/600/800 (isi).
- Mustard tidak dipakai untuk teks isi di atas krem. Kontras teks isi ≥ 4,5:1.
- Target sentuh ≥ 44px. Animasi dimatikan di `prefers-reduced-motion: reduce`.
- Harga dalam bilangan bulat rupiah, ditampilkan `Rp186.000` (prefix `Rp` tanpa spasi + `toLocaleString('id-ID')`).
- Baris terakhir pesan WhatsApp pesanan selalu `(dari website)`.
- Data contoh tidak boleh lolos ke build produksi (`REQUIRE_REAL_CONTENT=1`).
- Tidak ada API route, server action, atau database. Kode tidak boleh bergantung pada fitur khusus Netlify.
- Dependensi runtime hanya `next`, `react`, `react-dom`, `zod`.

## Review Focus

1. **Batas cutoff di zona waktu lain.** Perangkat bukan WIB, atau waktu tepat di jam cutoff atau sekitar tengah malam WIB: tanggal tersedia tetap dihitung dalam WIB. Tepat di jam cutoff berarti sudah lewat. → tes di Task 2.
2. **Nama atau alamat hanya berisi spasi.** Harus dianggap kosong, dan tombol kirim tetap nonaktif. → tes di Task 3.
3. **Karakter khusus di nama atau alamat** (`&`, `#`, `?`, baris baru, emoji): pesan di WhatsApp harus utuh. → tes encode/decode bolak-balik di Task 3.
4. **State lama dari `sessionStorage`**: tanggal yang sudah tidak tersedia (lewat cutoff, atau masuk `closedDates`) direset, dan kunci item yang sudah tidak ada di `menu.json` diabaikan. → tes di Task 5.
5. **Jumlah di luar batas**: tidak bisa di bawah 0 atau di atas 99, dan item dengan jumlah 0 tidak masuk pesan. → tes di Task 3 dan Task 5.

---

## Struktur file

```
data/site.json, data/menu.json, data/faq.json, data/reviews.json   konten (contoh)
scripts/check-content.ts          penjaga data contoh (prebuild)
src/lib/content.ts                tipe, skema zod, getContent(), findPlaceholders()
src/lib/dates.ts                  logika tanggal WIB dan format tanggal
src/lib/money.ts                  formatRupiah()
src/lib/order.ts                  baris pesanan, total, validasi, teks pesan, URL wa.me
src/lib/analytics.ts              track()
src/app/layout.tsx, globals.css   font, token, metadata dasar
src/app/page.tsx                  landing
src/app/menu/page.tsx             menu
src/components/*.tsx              header, footer, stempel, ticker, badge contoh, hitung mundur
src/components/landing/*.tsx      satu file per bagian landing
src/components/menu/*.tsx         MenuOrder (klien), ProductCard, DateChips, FulfillmentField, OrderBar
src/components/menu/useOrderState.ts
public/logo-dapur-fiku.png        logo dari prototype
netlify.toml, vitest.config.ts, vitest.setup.ts
```

---

### Task 1: Kerangka proyek, skema konten, dan penjaga data contoh

**Files:**
- Create: kerangka Next.js (`package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `src/app/layout.tsx`, `src/app/page.tsx` sementara), `.gitignore`, `vitest.config.ts`, `vitest.setup.ts`, `netlify.toml`
- Create: `src/lib/content.ts`, `data/site.json`, `data/menu.json`, `data/faq.json`, `data/reviews.json`, `scripts/check-content.ts`, `public/logo-dapur-fiku.png`
- Test: `src/lib/content.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type Size = { id: string; label: string; price: number; packagingFee?: number };
  export type Product = { id: string; name: string; category: string; description: string;
    image: string | null; featured: boolean; fullDates: string[]; sizes: Size[]; placeholder?: boolean };
  export type Category = { id: string; label: string };
  export type Menu = { categories: Category[]; products: Product[] };
  export type Site = { placeholder?: boolean; name: string; categoryLabel: string;
    whatsapp: string; instagram: string; address: string; mapsUrl: string; mapsEmbedUrl?: string;
    pickupHours: string; cutoffTime: string; maxDaysAhead: number; closedDates: string[];
    heroLine: string; whyPreorder: { title: string; text: string }[];
    about: { title: string; story: string };
    events: { text: string; whatsappGreeting: string; image: string | null };
    askGreeting: string };
  export type Faq = { q: string; a: string; placeholder?: boolean };
  export type Review = { name: string; text: string };
  export type Content = { site: Site; menu: Menu; faq: Faq[]; reviews: Review[] };
  export function parseContent(raw: unknown): Content;   // melempar ZodError jika tidak valid
  export function getContent(): Content;                 // parseContent atas impor JSON dari data/
  export function findPlaceholders(c: Content): string[]; // path, mis. "site", "menu.products[nastar]", "faq[0]"
  ```

- [ ] **Step 1: Kerangka.** `git init` di root folder. Buat aplikasi Next.js 16.5 di root (TypeScript, App Router, ESLint, folder `src/`, alias `@/*`, tanpa Tailwind). `create-next-app` menolak folder yang sudah berisi file, jadi buat di subfolder sementara lalu pindahkan isinya. File brief dan prototype yang sudah ada jangan diubah atau dipindah. Tambah dev deps `vitest@5 @vitest/coverage-v8 jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom @vitejs/plugin-react tsx` dan dep `zod@4`. Script: `"test": "vitest run"`, `"check-content": "tsx scripts/check-content.ts"`, `"prebuild": "npm run check-content"`. Vitest memakai environment `jsdom`, alias `@`, dan setup yang mengimpor `@testing-library/jest-dom/vitest`.
- [ ] **Step 2: Logo.** Ekstrak PNG logo 480×480 dari prototype ke `public/logo-dapur-fiku.png`. Asetnya ada di dalam bundel bersarang: `__bundler/manifest` halaman luar, lalu halaman "Landing page" (gzip + base64), lalu manifest di dalamnya dengan mime `image/png`. Cek hasilnya secara visual: stempel bulat mustard dengan tulisan DAPURFIKU.
- [ ] **Step 3: Tes yang gagal** di `src/lib/content.test.ts`:
  - `parseContent accepts the sample data` → `parseContent({site, menu, faq, reviews})` dari JSON contoh tidak melempar.
  - `rejects bad whatsapp` → `whatsapp: "0812..."` melempar. Pola wajib `^62\d{8,13}$`.
  - `rejects non-integer or non-positive price` → `price: 1500.5` dan `price: 0` melempar.
  - `rejects product without sizes` → `sizes: []` melempar.
  - `rejects bad dates` → `closedDates: ["2026-13-01"]`, `fullDates: ["20-12-2026"]`, dan `cutoffTime: "25:00"` melempar.
  - `rejects product whose category is not in categories` melempar.
  - `findPlaceholders lists every placeholder` → pada data contoh, hasilnya memuat `"site"`, setiap `menu.products[<id>]`, dan setiap `faq[<i>]` yang ber-`placeholder: true`. Pada salinan tanpa flag placeholder, hasilnya `[]`.
- [ ] **Step 4:** `npm test -- content` → GAGAL (modul belum ada).
- [ ] **Step 5: Implementasi `src/lib/content.ts`** dengan skema zod sesuai tipe di atas. `cutoffTime` berpola `^([01]\d|2[0-3]):[0-5]\d$`. Tanggal berpola `YYYY-MM-DD` dan dicek valid lewat `Date`. `maxDaysAhead` bilangan bulat 1–60. `packagingFee` bilangan bulat ≥ 0. ID produk dan ukuran unik.
- [ ] **Step 6: Data contoh.** Semua file `data/` diisi data contoh dengan `placeholder: true`. Nama dan teksnya jelas contoh, misalnya `"name": "Nastar (contoh)"`. Ada 3 kategori (`jus` "Jus", `kue-kering` "Kue kering", `hampers` "Hampers"), 2 produk per kategori, minimal satu produk dengan 2 ukuran, satu ukuran dengan `packagingFee`, satu produk dengan `fullDates`, dan 2 produk `featured`. Nilai: `cutoffTime "18:00"`, `maxDaysAhead 14`, `closedDates []`, 5 FAQ sesuai prototype (pesan berapa hari sebelumnya, ubah atau batal, pengantaran, cara bayar, daya tahan). `reviews.json` berisi `[]`. `image: null` dipakai sampai foto asli ada.
- [ ] **Step 7: `scripts/check-content.ts`.** Panggil `getContent()`; kalau gagal, cetak error zod lalu `exit 1`. Kalau `process.env.REQUIRE_REAL_CONTENT === "1"` dan `findPlaceholders()` tidak kosong, cetak `Konten masih contoh:` diikuti daftar path, lalu `exit 1`. Selain itu cetak jumlah placeholder sebagai peringatan dan `exit 0`.
- [ ] **Step 8: `netlify.toml`.** `[build] command = "npm run build"`, `[build.environment] NODE_VERSION = "22"`, `[context.production.environment] REQUIRE_REAL_CONTENT = "1"`.
- [ ] **Step 9: Verifikasi.**
  - `npm test` → semua lulus.
  - `npm run build` → sukses dengan peringatan placeholder.
  - `REQUIRE_REAL_CONTENT=1 npm run check-content` → exit 1 dengan daftar path.
- [ ] **Step 10: Commit** `feat: kerangka Next.js, skema konten, penjaga data contoh`.

### Task 2: Logika tanggal WIB

**Files:**
- Create: `src/lib/dates.ts`, `src/lib/money.ts`
- Test: `src/lib/dates.test.ts`, `src/lib/money.test.ts`

**Interfaces:**
- Consumes: `Site['cutoffTime' | 'maxDaysAhead' | 'closedDates']`
- Produces:
  ```ts
  export type DateRules = { cutoffTime: string; maxDaysAhead: number; closedDates: string[] };
  export function availableDates(now: Date, rules: DateRules): string[];          // YYYY-MM-DD, naik
  export function cutoffFor(date: string, cutoffTime: string): Date;              // instan UTC
  export function nextDeadline(now: Date, rules: DateRules): { date: string; deadline: Date } | null;
  export function formatDateLong(date: string): string;   // "Sabtu, 20 Desember 2026"
  export function formatDateChip(date: string): { weekday: string; day: string; month: string }; // "Sab","20","Des"
  export function formatRupiah(n: number): string;        // di money.ts: "Rp186.000"
  ```

Aturan, dengan d0 = tanggal hari ini dalam WIB:
- Tanggal pertama adalah d0+1 jika jam WIB sekarang < `cutoffTime`, dan d0+2 jika ≥ `cutoffTime`.
- Tanggal terakhir d0+`maxDaysAhead`.
- Tanggal di `closedDates` dibuang.
- `cutoffFor(date)` adalah jam `cutoffTime` WIB pada hari sebelum `date`.
- `nextDeadline` memakai tanggal pertama dari `availableDates`.
- WIB dihitung dengan offset tetap +7 jam memakai getter UTC. Format tanggal memakai `Intl.DateTimeFormat('id-ID', { timeZone: 'UTC' })` pada `date` yang diparse sebagai tengah malam UTC.

- [ ] **Step 1: Tes yang gagal** (rules `{cutoffTime:"18:00", maxDaysAhead:14, closedDates:[]}`):
  - `before cutoff → first date is tomorrow`: `now = 2026-12-18T10:59:00Z` (17:59 WIB Jumat 18 Des) → `[0] === "2026-12-19"`, panjang 14, `at(-1) === "2027-01-01"`.
  - `exactly at cutoff → day after tomorrow`: `2026-12-18T11:00:00Z` → `[0] === "2026-12-20"`, panjang 13.
  - `WIB day rollover`: `2026-12-18T17:30:00Z` (00:30 WIB Sabtu 19 Des) → `[0] === "2026-12-20"`.
  - `closedDates removed`: dengan `closedDates:["2026-12-19","2026-12-25"]`, waktu 10:59Z → tidak memuat kedua tanggal itu, `[0] === "2026-12-20"`.
  - `nextDeadline skips closed date`: kasus yang sama → `{date:"2026-12-20", deadline: 2026-12-19T11:00:00Z}`.
  - `nextDeadline null when everything closed`: `maxDaysAhead:1` dan tanggal itu ditutup → `null`.
  - `formatDateLong("2026-12-20") === "Minggu, 20 Desember 2026"`. `formatDateChip("2026-12-19")` → `{weekday:"Sab", day:"19", month:"Des"}`.
  - `formatRupiah(186000) === "Rp186.000"`, `formatRupiah(6000) === "Rp6.000"`, `formatRupiah(0) === "Rp0"`.
  - Proses tes dijalankan dengan `TZ=America/New_York` (atur `process.env.TZ` di `vitest.config.ts` lewat `test.env`) supaya ketergantungan pada zona perangkat ketahuan.
- [ ] **Step 2:** `npm test -- dates money` → GAGAL.
- [ ] **Step 3:** Implementasi `dates.ts` dan `money.ts` sesuai signature dan aturan di atas. Jika `Intl` menghasilkan singkatan berbeda (misalnya "Sab."), buang titiknya.
- [ ] **Step 4:** `npm test` → lulus.
- [ ] **Step 5: Commit** `feat: logika tanggal WIB dan format rupiah`.

### Task 3: Logika pesanan dan pesan WhatsApp

**Files:**
- Create: `src/lib/order.ts`
- Test: `src/lib/order.test.ts`

**Interfaces:**
- Consumes: `Product`, `Size`, `Site` (Task 1); `formatDateLong`, `formatRupiah` (Task 2)
- Produces:
  ```ts
  export type Fulfillment = 'pickup' | 'delivery';
  export type OrderState = { quantities: Record<string, number>; date: string | null;
    fulfillment: Fulfillment; address: string; name: string };
  export const MAX_QTY = 99;
  export const itemKey: (productId: string, sizeId: string) => string;   // `${productId}:${sizeId}`
  export const emptyOrder: OrderState;   // {quantities:{}, date:null, fulfillment:'pickup', address:'', name:''}
  export type OrderLine = { product: Product; size: Size; qty: number };
  export function orderLines(state: OrderState, products: Product[]): OrderLine[]; // urut menu, qty>0, kunci tak dikenal diabaikan
  export function totals(lines: OrderLine[]): { itemCount: number; subtotal: number; packaging: number; total: number };
  export function problems(state: OrderState, lines: OrderLine[]): string[];
  export function buildMessage(state: OrderState, lines: OrderLine[]): string;
  export function waUrl(phone: string, text: string): string;   // https://wa.me/<phone>?text=<encodeURIComponent(text)>
  export function setQty(state: OrderState, key: string, qty: number): OrderState; // dibatasi 0..MAX_QTY, 0 menghapus kunci
  ```

Teks `problems`, sesuai urutan berikut dan hanya yang berlaku:
1. `"Pilih minimal 1 menu"`
2. `"Pilih tanggal"`
3. `"<nama produk> penuh di tanggal ini"` (satu entri per produk yang `fullDates`-nya memuat `state.date`)
4. `"Isi nama pemesan"`
5. `"Isi alamat pengantaran"` (hanya jika `delivery`)

Nama dan alamat di-`trim()` sebelum dicek dan sebelum dipakai di pesan.

Format `buildMessage`, baris dipisah `\n`, persis seperti ini:
```
Halo Dapur Fiku, saya mau PO:
- <product.name> (<size.label>) x <qty>
...
Kemasan: <formatRupiah(packaging)>      ← hanya jika packaging > 0
Total: <formatRupiah(total)>
Tanggal: <formatDateLong(date)>
Ambil sendiri                           ← pickup
Diantar ke: <address>                   ← delivery, alamat baris baru diganti ", "
Ongkir: dikonfirmasi owner              ← hanya delivery
Nama: <name>
(dari website)
```
`total = subtotal + packaging`, dengan `subtotal = Σ price×qty` dan `packaging = Σ (packagingFee ?? 0)×qty`.

- [ ] **Step 1: Tes yang gagal** dengan fixture produk lokal (bukan data contoh):
  - `orderLines` mengikuti urutan produk lalu urutan ukuran, mengabaikan `"hilang:x"`, dan mengabaikan qty 0.
  - `totals` untuk Nastar besar (85000, kemasan 3000) x2 dan Jus 1 L (10000, tanpa kemasan) x1 → `{itemCount:3, subtotal:180000, packaging:6000, total:186000}`.
  - `buildMessage` pickup → string persis contoh spec: baris Kemasan `Rp6.000`, `Total: Rp186.000`, `Tanggal: Minggu, 20 Desember 2026` untuk `date:"2026-12-20"`, `Ambil sendiri`, `Nama: Rina`, baris akhir `(dari website)`.
  - `buildMessage without packaging omits Kemasan line`.
  - `buildMessage delivery` memuat `Diantar ke: Jl. Melati 5, Bekasi Timur` (input alamat `"Jl. Melati 5\nBekasi Timur"`) dan `Ongkir: dikonfirmasi owner`, dan tidak memuat `Ambil sendiri`.
  - `problems` untuk `emptyOrder` → `["Pilih minimal 1 menu","Pilih tanggal","Isi nama pemesan"]`.
  - `problems treats whitespace-only name and address as empty` → nama `"   "` dan delivery dengan alamat `" \n "` memuat `"Isi nama pemesan"` dan `"Isi alamat pengantaran"`.
  - `problems reports full product` → produk dengan `fullDates:["2026-12-20"]` dan `date:"2026-12-20"` memuat `"<nama> penuh di tanggal ini"`.
  - `problems is empty for a complete order`.
  - `waUrl round-trips special characters` → pesan dengan nama `"Rina & Co #1? 🍰"`: `new URL(url).searchParams.get('text')` sama persis dengan pesan asli, dan URL diawali `https://wa.me/6281234567890?text=`.
  - `setQty clamps` → -1 menjadi kunci terhapus, 150 menjadi 99, 0 menghapus kunci.
- [ ] **Step 2:** `npm test -- order` → GAGAL.
- [ ] **Step 3:** Implementasi `src/lib/order.ts` sesuai interface dan format di atas.
- [ ] **Step 4:** `npm test` → lulus.
- [ ] **Step 5: Commit** `feat: logika pesanan dan pesan WhatsApp`.

### Task 4: Tata letak, token visual, dan komponen bersama

**Files:**
- Create/Modify: `src/app/layout.tsx`, `src/app/globals.css`
- Create: `src/components/SiteHeader.tsx`, `SiteFooter.tsx`, `Stamp.tsx`, `Ticker.tsx`, `PlaceholderBadge.tsx`, `src/lib/analytics.ts` (gaya tombol sebagai kelas global `.btn`, `.btn-primary`, `.btn-outline` di `globals.css`)
- Test: `src/components/shared.test.tsx`

**Interfaces:**
- Consumes: `getContent()`, `Site`
- Produces:
  ```ts
  <SiteHeader variant="landing" | "menu" site={Site} />  // landing: tombol "Pre-order" → /menu; menu: logo → /, ikon WA (aria-label "Chat WhatsApp") → waUrl(site.whatsapp, site.askGreeting)
  <SiteFooter site={Site} />                              // Instagram, WhatsApp, Menu, © <tahun berjalan> Dapur Fiku
  <Stamp ringText={string} center={string} sub?={string} label={string} />  // SVG stempel bulat; label → aria-label
  <Ticker items={string[]} />                             // running text, hormati reduced-motion
  <PlaceholderBadge show={boolean} />                     // teks "CONTOH", tidak dirender jika show=false
  export function track(event: 'kirim_whatsapp' | 'pesan_acara' | 'tanya_whatsapp'): void; // no-op sampai Task 7
  ```

- [ ] **Step 1: Tes yang gagal:**
  - Header menu merender link `aria-label="Chat WhatsApp"` dengan `href` diawali `https://wa.me/62`.
  - Footer memuat tahun berjalan.
  - `PlaceholderBadge show={false}` tidak merender apa pun, dan `show` merender teks "CONTOH".
- [ ] **Step 2:** `npm test -- shared` → GAGAL.
- [ ] **Step 3:** `layout.tsx` memuat Fraunces (normal 600/800, italic 500), Fredoka (500/600), dan Nunito (400/600/800) lewat `next/font/google` sebagai variabel CSS, serta `lang="id"`. Metadata dasar: `metadataBase` dari `process.env.URL` (Netlify) dengan fallback `http://localhost:3000`, `title` template `%s · Dapur Fiku`, deskripsi dari `site.heroLine`, OG image `/logo-dapur-fiku.png`. `globals.css` berisi token di Global Constraints, latar bertekstur, gaya tombol primer (hijau, tinggi 56–60px, radius penuh, Fredoka kapital), tombol garis, dan `:focus-visible` yang terlihat. Komponen mengikuti markup prototype: template halaman "Landing page" dan "Menu" di dalam bundel `Website Dapur Fiku.html` (cara membuka bundel sama dengan Task 1 Step 2; template ada di `__bundler/template` tiap halaman).
- [ ] **Step 4:** `npm test` → lulus. `npm run build` → sukses.
- [ ] **Step 5: Commit** `feat: tata letak, token visual, komponen bersama`.

### Task 5: Halaman menu dan alur pesan

**Files:**
- Create: `src/app/menu/page.tsx`, `src/components/menu/MenuOrder.tsx` (`'use client'`), `ProductCard.tsx`, `DateChips.tsx`, `FulfillmentField.tsx`, `OrderBar.tsx`, `useOrderState.ts`, `menu.module.css`
- Test: `src/components/menu/MenuOrder.test.tsx`, `src/components/menu/useOrderState.test.ts`

**Interfaces:**
- Consumes: semua fungsi Task 2 dan 3, `track` (Task 4)
- Produces:
  ```ts
  <MenuOrder menu={Menu} site={Site} />
  export function useOrderState(products: Product[], allowedDates: string[]):
    [OrderState, (updater: (s: OrderState) => OrderState) => void];
  export function sanitize(saved: unknown, products: Product[], allowedDates: string[]): OrderState;
  ```
  - Kunci `sessionStorage`: `"dapurfiku-order-v1"`.
  - `sanitize` mengembalikan `emptyOrder` jika data rusak, membuang kunci item yang tidak dikenal, membatasi qty 0..99, dan me-reset `date` ke `null` jika tidak ada di `allowedDates`.

Perilaku halaman:
- Strip mustard di atas: "PO untuk <hari> tutup pukul <cutoffTime>", dari `nextDeadline`.
- Judul "Menu *PO.*", lalu filter kategori (Semua + kategori dari data).
- Kartu produk sesuai prototype. Setiap ukuran tampil sebagai baris: label, harga, `[−] qty [+]` (aria-label "Kurangi <produk> <ukuran>" / "Tambah …"). Kalau `packagingFee` ada, harga ditambah keterangan kecil "+ kemasan Rp…".
- Bagian "Ambil tanggal": chip dari `availableDates(now)`, berupa radio group yang bisa dipakai dengan keyboard.
- Kartu yang `fullDates`-nya memuat tanggal terpilih tampil redup dengan stempel "Penuh". Tombol tambahnya nonaktif, tapi tombol kurangi tetap aktif supaya pelanggan bisa membuang item itu.
- `FulfillmentField`: radio "Ambil sendiri" / "Diantar". Kalau Diantar, muncul `<textarea>` alamat dan teks "Ongkir dikonfirmasi via WhatsApp". Di bawahnya `<input>` nama dengan `autocomplete="name"`.
- `OrderBar` menempel di bawah: "<n> item · <total>". Kalau ada `problems`, tombol "Kirim ke WhatsApp" nonaktif (`aria-disabled`) dan masalah pertama tampil di atasnya (`aria-live="polite"`). Kalau tidak ada masalah, tombolnya berupa `<a href={waUrl(...)} target="_blank" rel="noopener">` dan memanggil `track('kirim_whatsapp')` saat diklik.
- `availableDates` dihitung di klien setelah mount (`useEffect`) supaya tanggal tidak terkunci di waktu build. Sebelum itu tampilkan placeholder baris chip.
- `PlaceholderBadge` tampil di kartu produk ber-`placeholder`.

- [ ] **Step 1: Tes yang gagal** `useOrderState.test.ts`:
  - `sanitize(null)` → `emptyOrder`.
  - `sanitize` membuang `"hilang:x"` dan membatasi qty 500 menjadi 99.
  - `sanitize` me-reset `date` yang tidak ada di `allowedDates` menjadi `null`, dan mempertahankan yang ada.
  - `sanitize("bukan objek")` → `emptyOrder`.
- [ ] **Step 2: Tes yang gagal** `MenuOrder.test.tsx`. Pakai `vi.setSystemTime(new Date("2026-12-18T05:00:00Z"))` dan fixture menu dengan 2 produk, salah satunya `fullDates:["2026-12-19"]`:
  - Awalnya tombol kirim `aria-disabled="true"` dan teks "Pilih minimal 1 menu" tampil.
  - Klik "Tambah <produk A> <ukuran>" dua kali → bar menampilkan "2 item".
  - Pilih chip 20 Des, pilih "Diantar", isi alamat dan nama → muncul link dengan `href` diawali `https://wa.me/`, dan `text` hasil decode memuat `x 2`, `Diantar ke:`, `(dari website)`.
  - Tambah produk B (yang penuh 19 Des), lalu pilih chip 19 Des → teks "<produk B> penuh di tanggal ini" tampil dan tombol nonaktif.
  - Tombol tambah tidak lagi menambah setelah qty 99 (atur lewat `sessionStorage` awal berisi qty 99).
  - Next.js `next/image`, jika dipakai di `ProductCard`, di-mock di `vitest.setup.ts` menjadi `<img>`.
- [ ] **Step 3:** `npm test -- menu` → GAGAL.
- [ ] **Step 4:** Implementasi komponen dan hook. `src/app/menu/page.tsx` adalah server component yang memanggil `getContent()`, dengan `metadata.title = "Menu PO"`.
- [ ] **Step 5:** `npm test` → lulus. `npm run build` → sukses.
- [ ] **Step 6: Cek manual.** Jalankan `npm run dev`, buka `/menu` di viewport 390×844. Susun pesanan lalu klik kirim, dan pastikan teks di URL WhatsApp sesuai format. Navigasi keyboard harus bisa menjangkau semua kontrol dengan fokus yang terlihat.
- [ ] **Step 7: Commit** `feat: halaman menu dan alur pesan WhatsApp`.

### Task 6: Halaman landing

**Files:**
- Modify: `src/app/page.tsx`
- Create: `src/components/Countdown.tsx` (`'use client'`), `src/components/landing/Hero.tsx`, `WhyPreorder.tsx`, `MenuThisWeek.tsx`, `Favorites.tsx`, `HowToOrder.tsx`, `Events.tsx`, `About.tsx`, `Reviews.tsx`, `Faq.tsx`, `Location.tsx`, `ClosingCta.tsx`, `landing.module.css`
- Test: `src/components/landing/landing.test.tsx`

**Interfaces:**
- Consumes: `getContent()`, `nextDeadline`, `formatDateLong`, `formatRupiah`, `waUrl`, `track`, komponen Task 4
- Produces: `<Countdown rules={DateRules} />` dengan teks "PO untuk <weekday> tutup dalam" dan nilai "<j>j <m>m", diperbarui tiap 30 detik. Kalau `nextDeadline` `null`, tampil "PO sedang tutup".

Isi dan urutan mengikuti tabel landing di spec dan template prototype. Ketentuan tambahan:
- Hero: label `site.categoryLabel · Bekasi`, judul "Dibuat *setelah* kamu pesan.", lalu foto produk `featured` pertama atau blok mustard bila `image` null, `Stamp` "Pre-order · dibuat setelah dipesan ·" / "PO" / "H-1".
- Ticker: `["PO buka sekarang", "Pesan sebelum pukul <cutoffTime> untuk besok", "Kuota terbatas"]`.
- `MenuThisWeek`: semua produk, nama + `mulai <formatRupiah(min price)>`, dikelompokkan per kategori.
- `HowToOrder`: "Pilih menu", "Pilih tanggal", "Kirim ke WhatsApp & bayar", "Ambil / diantar".
- `Events`: tombol "Pesan untuk acara" → `waUrl(site.whatsapp, site.events.whatsappGreeting)` dan `track('pesan_acara')`.
- "Tanya via WhatsApp" → `waUrl(site.whatsapp, site.askGreeting)` dan `track('tanya_whatsapp')`.
- `Reviews`: mengembalikan `null` bila `reviews.length === 0`.
- `Faq`: `<details>/<summary>`.
- `Location`: iframe embed hanya bila `mapsEmbedUrl` ada (`title="Peta lokasi Dapur Fiku"`, `loading="lazy"`), lalu tombol "Buka di Google Maps" → `mapsUrl`.

- [ ] **Step 1: Tes yang gagal:**
  - `Countdown`: `setSystemTime(2026-12-18T05:00:00Z)` dengan cutoff 18:00 → "6j 0m" dan "Sabtu".
  - `Countdown` tanpa tanggal tersedia → "PO sedang tutup".
  - `Reviews` dengan `[]` tidak merender heading "Kata pelanggan".
  - Tombol "Pesan untuk acara" ber-`href` dengan `text` hasil decode sama dengan `events.whatsappGreeting`.
  - `MenuThisWeek` menampilkan "mulai Rp…" dengan harga termurah dari produk 2 ukuran.
- [ ] **Step 2:** `npm test -- landing` → GAGAL.
- [ ] **Step 3:** Implementasi bagian-bagian landing dan `page.tsx`.
- [ ] **Step 4:** `npm test` → lulus. `npm run build` → sukses.
- [ ] **Step 5: Cek manual** di 390px dan 1280px. Di laptop, konten dibatasi lebar maksimal sekitar 480px dan diletakkan di tengah, atau dibuat grid yang wajar. Bandingkan dengan prototype bagian per bagian, lalu cek kontras teks dengan alat cek kontras.
- [ ] **Step 6: Commit** `feat: halaman landing`.

### Task 7: Analitik, panduan konten, dan pengecekan akhir

**Files:**
- Modify: `src/lib/analytics.ts`, `src/app/layout.tsx`
- Create: `README.md`

- [ ] **Step 1: Pilih penyedia analitik.** Syaratnya: paket gratis, penggunaan komersial diizinkan dalam syarat resminya, tanpa cookie pelacak, dan mendukung event kustom. Cek halaman syarat dan harga penyedia, lalu catat nama penyedia dan URL syaratnya di README. Kalau tidak ada penyedia yang memenuhi, `track` tetap no-op dan hal ini dilaporkan ke @ikhsan.
- [ ] **Step 2:** `track()` mengirim event ke penyedia itu. Skrip dimuat lewat `next/script` hanya jika `NEXT_PUBLIC_ANALYTICS_ID` ada, dan `track` tetap aman (no-op) kalau skrip belum dimuat. Tes: `track` tidak melempar saat penyedia tidak ada.
- [ ] **Step 3: `README.md` dalam bahasa Indonesia, untuk perawat konten.** Isinya:
  - cara menjalankan proyek (`npm install`, `npm run dev`, `npm test`);
  - arti setiap kolom `data/*.json`;
  - cara menandai data sudah asli (hapus `placeholder`);
  - kenapa build produksi gagal selama data masih contoh;
  - cara deploy di Netlify (hubungkan repo; deploy preview tetap jalan dengan data contoh);
  - daftar *Kebutuhan dari owner* yang merujuk ke brief.
- [ ] **Step 4: Pengecekan akhir.**
  - `npm run lint` → tanpa error.
  - `npm test` → lulus.
  - `npm run build` → sukses.
  - `REQUIRE_REAL_CONTENT=1 npm run build` → gagal dengan daftar konten contoh.
  - Lighthouse mobile pada `npm start` untuk `/` dan `/menu`: Accessibility ≥ 95, tanpa error kontras.
- [ ] **Step 5: Commit** `feat: analitik klik dan panduan konten`.
