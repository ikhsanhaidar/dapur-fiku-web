# Desain Website Dapur Fiku: Fase 1

13 Des 2026 · disusun dari *Brief Website Dapur Fiku (revisi).md*, prototype *Website Dapur Fiku.html*, dan diskusi dengan @ikhsan.

## Tujuan dan alasan

Dapur Fiku adalah usaha makanan dan minuman rumahan di Bekasi yang menjual dengan sistem pre-order (PO). Produknya jus, kue kering, dan hampers. Saat ini cutoff, harga, dan cara pesan dijelaskan ulang ke tiap pelanggan lewat WhatsApp, lalu detail pesanan (menu, ukuran, tanggal, alamat) dikumpulkan lewat chat bolak-balik.

Fase 1 adalah website sisi pelanggan dengan dua halaman, landing dan menu, untuk dibuka di HP. Pelanggan harus bisa:

1. paham cara PO, cutoff, dan aturannya dalam satu kunjungan;
2. menyusun pesanan lengkap (menu, ukuran, jumlah, tanggal, ambil atau antar, nama, alamat) lalu mengirimnya ke WhatsApp owner sebagai **satu pesan rapi**.

Owner tetap bekerja di WhatsApp seperti sekarang. Website tidak menyimpan pesanan.

## Sasaran, bukan sasaran, dan yang harus dihindari

**Sasaran**
- Pesan WhatsApp dari website sudah memuat semua yang owner perlukan untuk menerima pesanan, kecuali ongkir dan pembayaran.
- Konten (menu, harga, cutoff, FAQ, kontak) diubah lewat file JSON tanpa menyentuh komponen.
- Kode bisa dikembangkan ke Fase 2 (keranjang tersimpan, kuota, pembayaran) tanpa membangun ulang dari awal.

**Bukan sasaran Fase 1**
- Database, backend, akun pelanggan, pembayaran online, kuota otomatis, halaman admin.
- Menghitung ongkir.
- Fitur Fase 2 seperti keranjang tersimpan, nomor pesanan, dan instruksi bayar.

**Yang harus dihindari (gagal walaupun situs berjalan)**
- Harga, ulasan, atau angka karangan yang tampil ke publik. Data contoh tidak boleh lolos ke produksi.
- Total di website berbeda dari tagihan owner, misalnya karena biaya kemasan tidak ikut dihitung.
- Pelanggan bisa mengirim pesan tanpa tanggal, nama, atau alamat (untuk pesanan antar), sehingga owner tetap harus bertanya ulang.
- Tanggal ambil yang ditawarkan sudah melewati cutoff.

## Batasan

- Dibuka terutama di HP (lebar 360–430 px) dan tetap rapi di laptop.
- Biaya hosting nol. Website ini dipakai untuk usaha, jadi paket gratis Vercel (Hobby) tidak boleh dipakai karena hanya untuk penggunaan non-komersial.
- Kontras teks isi minimal 4,5:1. Mustard `#E8A41C` di atas krem tidak memenuhi syarat ini, jadi mustard hanya untuk hiasan, teks besar, atau sebagai latar dengan teks hijau tua.
- Semua waktu dihitung dalam zona Asia/Jakarta (WIB), apa pun zona waktu perangkat pelanggan.
- Dirawat oleh satu orang atau tim kecil mahasiswa. Hindari dependensi yang tidak perlu.

## Pendekatan yang dipertimbangkan

| Pendekatan | Kelebihan | Kekurangan |
| --- | --- | --- |
| **Next.js penuh (dipilih)** | Halaman di-render server, sehingga pratinjau link (Open Graph) muncul di WhatsApp dan Instagram. Ada optimasi gambar dan metadata bawaan. Tim sudah memakai React. | Butuh hosting yang mendukung server Next.js. |
| Next.js static export | Bisa di hosting statis mana pun. | Pilihan awal di brief. @ikhsan memilih Next.js penuh. |
| Vite + React | Sama dengan aplikasi owner. | Halaman baru terisi setelah JavaScript jalan, jadi pratinjau link lemah. |
| HTML, CSS, dan JS biasa | Paling ringan. | Logika pesanan ditulis manual, dan jalan ke Fase 2 lebih jauh. |

**Next.js dipakai hanya untuk tampilan.** Fase 2 tetap mengikuti brief: memperluas backend Express + Prisma milik aplikasi owner dengan endpoint publik, bukan membuat API route atau server action Next.js yang menyentuh database. Tujuannya satu database dan satu tempat aturan bisnis.

**Hosting: Netlify paket gratis.** Penggunaan komersial diizinkan dan Next.js penuh didukung. Vercel berbayar dan Cloudflare dengan adapter OpenNext juga dipertimbangkan. Vercel ditolak karena biaya bulanan, Cloudflare karena perawatannya lebih rumit. Kode tidak boleh bergantung pada fitur khusus Netlify, supaya bisa pindah ke Vercel tanpa diubah.

## Keputusan yang sudah diambil

### Proyek
- Proyek Next.js mandiri di folder `dapur-fiku-web`, terpisah dari repo aplikasi owner (`frontend/`, `backend/`, `ai/`).
- Logo diambil dari prototype (PNG 480×480, stempel mustard dan hijau). Ini logo yang sama dengan `logo-dapur-fiku.png` di aplikasi owner.

### Alur pesan di halaman menu (pilihan "B")
Pelanggan memilih beberapa item lalu mengirim **satu** pesan. Tidak ada tombol WhatsApp per produk.

1. **Produk dan ukuran.** Setiap kartu produk menampilkan foto, nama, deskripsi singkat, dan daftar ukuran. Setiap ukuran punya label (misalnya "Toples besar" atau "Botol 1 L"), harga, dan penghitung `− jumlah +` sendiri. Pelanggan bisa memesan beberapa ukuran dari produk yang sama sekaligus.
2. **Semua menu bisa diambil di tanggal mana pun.** Tidak ada jadwal per menu.
3. **Tanggal ambil atau antar.** Deretan pilihan tanggal:
   - Tanggal paling awal adalah besok jika waktu sekarang (WIB) sebelum jam cutoff, dan lusa jika sudah lewat cutoff.
   - Tanggal terakhir adalah N hari ke depan (`maxDaysAhead`, default 14).
   - Tanggal di `closedDates` (libur owner) tidak ditampilkan.
4. **Cara terima: Ambil sendiri / Diantar.** Kalau memilih Diantar, muncul isian alamat dan keterangan "Ongkir dikonfirmasi via WhatsApp". Ongkir tidak dihitung.
5. **Nama pemesan** wajib diisi.
6. **Bar bawah** (menempel di bawah layar): jumlah item, total harga, dan tombol **Kirim ke WhatsApp**. Tombol nonaktif sampai ada ≥1 item, tanggal terpilih, nama terisi, dan alamat terisi jika Diantar. Saat nonaktif, tampilkan apa yang masih kurang. Jangan hanya membuat tombolnya abu-abu tanpa keterangan.
7. **Biaya kemasan.** Setiap ukuran punya kolom opsional `packagingFee`. Jika kolom ini diisi di ukuran yang dipesan, total menambahkan kemasan × jumlah dan pesan memuat baris `Kemasan`. Jika kosong di semua item, baris itu tidak muncul. Owner belum memastikan ada biaya kemasan atau tidak.
8. **Menu penuh.** Setiap produk boleh punya `fullDates` (tanggal yang kuotanya sudah habis, diisi manual oleh owner). Pada tanggal itu kartu tampil redup dengan label "Penuh" bergaya stempel seperti prototype. Penghitungnya nonaktif, dan item yang sudah dipilih untuk produk itu ditandai supaya pelanggan menghapusnya atau mengganti tanggal. Pesan tidak boleh dikirim selama ada item penuh di tanggal terpilih.
9. Pilihan pelanggan hanya ada di memori halaman. Tidak disimpan ke server. *(Keputusan builder: boleh disimpan di `sessionStorage` supaya tidak hilang saat pelanggan kembali dari WhatsApp.)*

**Format pesan WhatsApp** (dikirim ke `https://wa.me/<nomor>?text=<pesan ter-encode>`):

```
Halo Dapur Fiku, saya mau PO:
- Nastar (Toples besar) x 2
- Jus Mangga (Botol 1 L) x 1
Kemasan: Rp6.000            ← hanya jika ada packagingFee
Total: Rp186.000
Tanggal: Minggu, 20 Desember 2026
Ambil sendiri               ← atau: Diantar ke: <alamat>
Nama: Rina
(dari website)
```

- Harga diformat `Rp` dengan pemisah ribuan titik (format `id-ID`), tanpa desimal.
- Tanggal ditulis lengkap dalam bahasa Indonesia, zona WIB.
- Baris terakhir selalu `(dari website)` karena dipakai owner untuk menghitung pesanan yang datang dari website.
- Jika ada ongkir, total tidak memuatnya. Untuk pesanan antar tambahkan baris `Ongkir: dikonfirmasi owner`.

### Halaman landing
Mengikuti urutan dan gaya prototype "landing page versi 2", dengan beberapa penyesuaian:

| Bagian | Isi | Penyesuaian dari prototype |
| --- | --- | --- |
| Header | Logo, nama, tombol "Pre-order" ke /menu | – |
| Hero | Label kategori, judul "Dibuat *setelah* kamu pesan.", foto andalan, stempel PO | Label kategori dari data, bukan "Premium dessert & beverages" yang dikunci di kode |
| Running text | Info PO | "Ambil [Hari]" diganti "Pesan sebelum pukul [cutoff] untuk besok" |
| Ajakan + hitung mundur | Kalimat pembuka, hitung mundur ke cutoff untuk tanggal tersedia paling awal (jam cutoff pada hari sebelum tanggal itu, WIB), tombol ke menu, tombol "Tanya via WhatsApp" | Hitung mundur memakai WIB, bukan jam perangkat, dan melewati tanggal libur. Teksnya menyebut tanggalnya ("PO untuk Sabtu tutup dalam…"), bukan selalu "besok" |
| Kenapa pre-order | Tiga poin | Teks dari data |
| **Menu minggu ini** | Daftar produk unggulan dengan harga "mulai Rp…" (harga ukuran termurah) | Dulu "Jadwal PO minggu ini" dengan hari ambil per menu. Diganti karena semua menu bisa diambil kapan saja |
| Menu favorit | Dua kartu foto produk `featured` | – |
| Cara pesan | 4 langkah: pilih menu, pilih tanggal, kirim ke WhatsApp dan bayar sesuai instruksi owner, ambil atau diantar | Langkah bayar menjelaskan bahwa pembayaran diurus lewat WhatsApp |
| Acara & hampers | Foto, teks minimal pesanan, tombol "Pesan untuk acara" | Tombol membuka WhatsApp dengan pesan pembuka khusus acara (bukan form menu) |
| Tentang | Logo, arti nama Fiku, cerita singkat | – |
| Ulasan | Kartu ulasan | **Bagian disembunyikan jika daftar ulasan kosong.** Tidak ada ulasan contoh di produksi |
| FAQ | Pertanyaan dan jawaban dari data | Elemen `<details>` |
| Lokasi | Alamat, peta, jam ambil, tombol Google Maps | Peta berupa embed Google Maps tanpa API key, atau hanya tautan jika embed belum ada |
| Ajakan penutup | Tombol pre-order dan pesan acara | – |
| Footer | Logo, Instagram, WhatsApp, Menu, tahun | Tahun dihitung otomatis |

### Data konten
Semua konten ada di folder `data/` dan divalidasi saat build. Struktur minimum:

- `site.json`: nama toko, label kategori, nomor WhatsApp (format `62…`), Instagram, alamat, URL Google Maps (dan embed bila ada), jam ambil, `cutoffTime` ("HH:mm" WIB), `maxDaysAhead`, `closedDates` (YYYY-MM-DD), cerita "Tentang", info acara dan hampers, poin "Kenapa pre-order".
- `menu.json`: daftar kategori dan produk. Setiap produk berisi `id`, `name`, `category`, `description`, `image`, `featured`, `fullDates[]`, dan `sizes[]`. Setiap ukuran berisi `id`, `label`, `price` (bilangan bulat rupiah), dan `packagingFee` (opsional).
- `faq.json` dan `reviews.json`. Setiap ulasan wajib punya nama dan teks, dan hanya dimasukkan dengan izin pelanggan.

Bentuk `Product` dan `sizes` sengaja dekat dengan model `Product` di aplikasi owner (nama, kategori, harga). Di Fase 2 data ini dipindah ke database lewat endpoint publik Express.

### Penjaga data contoh
- Setiap nilai atau entri yang masih contoh ditandai (misalnya `"placeholder": true` di level file atau entri, atau teks diawali `CONTOH`).
- Di mode development dan deploy preview, data contoh tampil dengan penanda "CONTOH" yang terlihat jelas.
- **Build produksi gagal** dengan pesan yang menyebut file dan entri yang masih contoh. Build produksi dideteksi lewat variabel lingkungan yang dapat diatur, misalnya `CONTEXT=production` di Netlify. Ini aturan brief: tidak ada data karangan yang tayang ke publik.
- Validasi skema berjalan di semua mode: nomor WhatsApp berformat benar, harga bilangan bulat positif, setiap produk punya ≥1 ukuran, tanggal berformat valid.

### Gaya visual
Mengikuti prototype dan tabel brand di brief:
- Warna: hijau tua `#1B3F12`, hijau sekunder `#2E6A1C`, mustard `#E8A41C`, krem `#F7EEDB` dengan tekstur titik halus (radial-gradient 7 px), teks redup di blok hijau `#DCD3BC`.
- Font: Fraunces (judul, satu kata miring per judul), Fredoka (label dan tombol, kapital, jarak antarhuruf lebar), Nunito (isi). Dimuat lewat `next/font/google`.
- Bingkai hijau 2–3 px, sudut membulat, stempel bulat SVG, running text beranimasi. Animasi dimatikan jika `prefers-reduced-motion`.
- Target sentuh minimal 44 px.

### Pengukuran
- Event "klik Kirim ke WhatsApp" dan "klik Pesan untuk acara" dicatat dengan alat analitik yang paket gratisnya mengizinkan penggunaan komersial dan tidak memakai cookie pelacak. Alatnya dipilih builder, dan syarat penggunaannya harus dicek.
- Pesanan nyata dihitung owner dari baris "(dari website)".

## Yang diserahkan ke builder

- Versi Next.js (rilis stabil terbaru, App Router) dan TypeScript.
- Cara styling (CSS Modules dengan variabel CSS untuk token warna dan font sudah cukup; tidak wajib Tailwind).
- Library validasi skema (zod konsisten dengan backend owner).
- Struktur komponen dan pengujian. Minimal ada tes unit untuk: perhitungan tanggal tersedia (sebelum dan sesudah cutoff, pergantian hari di WIB, `closedDates`), penyusunan pesan WhatsApp (encoding, kemasan, ambil vs antar), perhitungan total, dan penjaga data contoh.
- Metadata Open Graph (judul, deskripsi, gambar) untuk `/` dan `/menu`.
- Optimasi foto produk.

## Pertanyaan terbuka untuk owner (tidak menghalangi build)

Semua ini cukup diisi di `data/` tanpa mengubah kode: jam cutoff, `maxDaysAhead`, tanggal libur, ada atau tidaknya biaya kemasan, area antar, isi FAQ, minimal pesanan acara, serta semua konten di daftar *Kebutuhan dari owner* pada brief. Status persetujuan owner atas website ini juga masih **[PERLU KONFIRMASI]** menurut brief.
