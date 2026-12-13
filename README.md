# Website Dapur Fiku

Website pelanggan Dapur Fiku (Fase 1): landing page dan halaman menu. Pelanggan memilih menu, ukuran, jumlah, tanggal, dan cara terima, lalu pesanannya dikirim ke WhatsApp owner sebagai satu pesan rapi. Tidak ada database atau backend.

Dokumen terkait:
- Brief: `Brief Website Dapur Fiku (revisi).md`
- Desain: `docs/superpowers/specs/2026-12-13-website-fase1-design.md`
- Prototype: `Website Dapur Fiku.html`

## Menjalankan

Butuh Node.js 22 atau lebih baru.

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # tes unit dan komponen
npm run build   # build produksi (cek konten dulu)
```

## Mengubah konten

Semua isi website ada di folder `data/`. Setelah mengubah file, jalankan `npm run check-content` untuk memastikan isinya valid.

### `data/site.json`

| Kolom | Isi |
| --- | --- |
| `name` | Nama toko |
| `categoryLabel` | Label di atas judul, misalnya "Jus, kue kering & hampers" |
| `whatsapp` | Nomor WhatsApp owner, format `62…` tanpa `+` atau `0` di depan |
| `instagram` | URL akun Instagram |
| `address`, `pickupHours` | Alamat ambil dan jam ambil |
| `mapsUrl` | Tautan Google Maps |
| `mapsEmbedUrl` | (opsional) URL embed peta dari Google Maps → Bagikan → Sematkan peta |
| `cutoffTime` | Jam tutup PO untuk besok, format `HH:mm` WIB, misalnya `"18:00"` |
| `maxDaysAhead` | Berapa hari ke depan tanggal bisa dipilih (1–60) |
| `closedDates` | Tanggal libur, format `YYYY-MM-DD`, misalnya `["2026-12-25"]` |
| `heroLine` | Kalimat pembuka di halaman depan |
| `whyPreorder` | Poin "Kenapa pre-order" |
| `about` | Judul dan cerita "Tentang kami" |
| `events` | Teks pesanan acara, sapaan WhatsApp untuk acara, dan foto (`null` bila belum ada) |
| `askGreeting` | Sapaan WhatsApp untuk tombol "Tanya via WhatsApp" |

### `data/menu.json`

- `categories`: daftar kategori (`id` dan `label`).
- `products`: tiap produk punya:
  - `id` unik (huruf kecil, tanpa spasi), `name`, `category` (harus ada di `categories`), dan `description`;
  - `image`: path foto di folder `public/`, misalnya `"/products/nastar.jpg"`, atau `null`;
  - `featured: true` agar tampil di "Menu favorit" dan foto hero;
  - `fullDates`: tanggal yang kuotanya sudah habis untuk produk ini;
  - `sizes`: minimal satu ukuran, masing-masing berisi `id`, `label` (misalnya "Toples besar"), `price` (rupiah, angka bulat), dan `packagingFee` (opsional; isi hanya bila kemasan ditagih terpisah).

Harga di sini harus sama dengan harga jual di aplikasi pencatatan owner.

### `data/faq.json` dan `data/reviews.json`

- FAQ: daftar `{ "q": "...", "a": "..." }`.
- Ulasan: daftar `{ "name": "...", "text": "..." }`. Hanya masukkan ulasan asli dengan izin pelanggan. Bila daftarnya kosong, bagian ulasan tidak ditampilkan.

## Data contoh dan build produksi

Data yang belum asli ditandai `"placeholder": true` dan tampil dengan label **CONTOH**. Setelah diganti dengan data asli dari owner, hapus tanda `placeholder` itu.

Build produksi **sengaja gagal** selama masih ada data contoh, supaya harga atau teks karangan tidak tayang ke publik. Penjaga ini aktif lewat variabel `REQUIRE_REAL_CONTENT=1`, yang di Netlify diset otomatis untuk deploy produksi di `netlify.toml`. Untuk mencoba secara lokal:

```bash
REQUIRE_REAL_CONTENT=1 npm run build
```

## Deploy di Netlify

1. Hubungkan repo ini di Netlify. Pengaturan build sudah ada di `netlify.toml`.
2. Deploy preview (branch atau pull request) tetap jalan dengan data contoh, sehingga bisa dipakai untuk menunjukkan desain ke owner.
3. Deploy produksi baru berhasil setelah semua data contoh diganti.

Paket gratis Netlify boleh dipakai untuk usaha. Paket gratis Vercel (Hobby) hanya untuk penggunaan non-komersial, jadi tidak dipakai.

## Analitik

Klik "Kirim ke WhatsApp", "Pesan untuk acara", dan "Tanya via WhatsApp" dicatat dengan [Umami Cloud](https://umami.is). Paket Hobby-nya gratis untuk 100 ribu event per bulan, tidak memakai cookie, dan syaratnya mengizinkan penggunaan komersial ([syarat](https://umami.is/terms), [harga](https://umami.is/pricing)).

Cara mengaktifkan:
1. Buat akun Umami Cloud dan tambahkan website, lalu salin *Website ID*.
2. Di Netlify → Site configuration → Environment variables, isi `NEXT_PUBLIC_ANALYTICS_ID` dengan ID itu, lalu deploy ulang.

Tanpa ID ini, website tetap jalan dan tidak memuat skrip analitik. Jumlah pesanan nyata dihitung owner dari pesan WhatsApp yang diakhiri baris "(dari website)".

## Sebelum peluncuran

Lengkapi daftar *Kebutuhan dari owner* di brief: foto produk, daftar menu dan harga per ukuran, jam cutoff, aturan ubah atau batal, area antar, cara bayar, biaya kemasan, daya tahan produk, info pesanan acara, cerita "Fiku", ulasan, alamat, nomor WhatsApp, dan Instagram.
