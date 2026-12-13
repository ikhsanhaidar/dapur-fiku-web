# Brief Website Dapur Fiku

Dec 13, 2026 · @ikhsan

## Ringkasan

Dapur Fiku butuh website yang membuat pelanggan paham sistem pre-order dan memesan tanpa bolak-balik chat. Proyek dibagi dua fase: **Fase 1** meluncurkan landing page dan menu yang mengirim pesanan rapi ke WhatsApp; **Fase 2** menambah sistem pre-order penuh (tanggal, kuota, pembayaran, admin) hanya jika Fase 1 terbukti dipakai.

Tujuan:

- Pelanggan baru paham cara pesan, cutoff, dan aturan PO dalam satu kunjungan.
- Pesanan yang masuk ke owner sudah berisi menu, jumlah, dan tanggal ambil.
- Owner tidak perlu menjawab pertanyaan yang sama berulang kali di WhatsApp.

## Konteks bisnis

Dapur Fiku adalah UMKM *premium dessert & beverages* di Bekasi yang berjualan dengan sistem pre-order: produk dibuat setelah dipesan.

Kondisi saat ini:

- Pesanan masuk lewat WhatsApp Business, dicatat di HP dan Excel, dan owner menangani banyak pekerjaan operasional sendiri.
- Informasi seperti cutoff, kuota, harga, dan cara bayar dijelaskan ulang ke tiap pelanggan lewat chat.
- Sisi owner untuk pencatatan transaksi dan perhitungan HPP sudah dibangun terpisah. Website ini adalah sisi pelanggan.

## Target pengguna

| Pengguna | Kebutuhan utama | Perangkat |
| --- | --- | --- |
| Pelanggan baru dari Instagram atau WhatsApp | Paham cara PO, lihat menu dan harga, langsung pesan | HP |
| Pelanggan lama | Cek menu PO minggu ini dan pesan ulang dengan cepat | HP |
| Pemesan acara atau hampers | Tahu minimal pesanan dan cara menghubungi owner | HP dan laptop |
| Owner Dapur Fiku | Pesanan masuk lengkap dan rapi, lebih sedikit chat berulang | HP |

## Ruang lingkup

Fase 2 hanya dikerjakan setelah Fase 1 berjalan dan owner setuju pesanan masuk lewat website.

|  | Fase 1: Landing + pesan via WhatsApp | Fase 2: Sistem pre-order penuh |
| --- | --- | --- |
| Halaman | Landing page, halaman menu | Keranjang, pilih tanggal, konfirmasi, admin owner |
| Cara pesan | Tombol pesan membuka WhatsApp dengan pesan terisi (menu, jumlah, tanggal) | Checkout di website, pesanan tersimpan di database |
| Kuota dan tanggal | Ditulis manual di jadwal PO, dikelola owner | Kuota per tanggal otomatis, tanggal penuh tidak bisa dipilih |
| Pembayaran | Diurus di WhatsApp seperti sekarang | QRIS statis dengan cek manual, atau Midtrans |
| Update konten | Diubah di kode atau file data sederhana | Diubah owner dari halaman admin |
| Data pesanan | Tetap di WhatsApp | Bisa disambungkan ke pencatatan transaksi dan HPP owner |

Di luar lingkup kedua fase: aplikasi mobile, akun dan login pelanggan, program poin atau loyalty, dan integrasi GoFood atau GrabFood.

## Halaman dan alur pesan

Desain lima layar versi HP ada di [canvas Website Dapur Fiku](https://claude.ai/artifact/4MoFwnppgiUhR28J6bdhtG) dan bisa diklik dalam mode Prototype.

1. **Landing page**: hero dengan hitung mundur cutoff PO, running text, *Kenapa pre-order*, jadwal PO minggu ini, menu favorit, cara pesan, pesanan acara dan hampers, tentang, ulasan, FAQ, lokasi, dan ajakan pesan.
2. **Menu**: daftar produk per kategori, info cutoff, label menu yang kuotanya penuh, tombol keranjang.
3. **Keranjang** (Fase 2): jumlah per item, catatan untuk dapur, ringkasan biaya lengkap sebelum checkout.
4. **Pilih tanggal dan data** (Fase 2): tanggal ambil dengan sisa kuota, ambil sendiri atau diantar, nama dan nomor WhatsApp tanpa akun.
5. **Konfirmasi** (Fase 2): nomor pesanan, ringkasan, instruksi bayar QRIS atau transfer, tombol kirim bukti bayar ke WhatsApp.

Di Fase 1, langkah 3 sampai 5 diganti satu tombol yang membuka WhatsApp dengan pesan terisi, misalnya: *Halo Dapur Fiku, saya mau PO \[menu\] x \[jumlah\], ambil tanggal \[tanggal\].*

## Brand dan arah desain

Arah desain: berani, bernuansa stempel vintage seperti logo, dan tetap premium. Referensi utama untuk pola pre-order adalah Magnolia Bakery dan Levain Bakery; untuk gaya visual, Tacos Aqui (running text, hitung mundur, bingkai tebal, satu kata ditekankan).

| Elemen | Ketentuan |
| --- | --- |
| Warna utama | Hijau tua #1B3F12 (teks, tombol, blok gelap) |
| Warna aksen | Mustard #E8A41C, diambil dari logo, dipakai terbatas |
| Latar | Krem kertas #F7EEDB dengan tekstur titik halus |
| Font judul | Fraunces, satu kata per judul dibuat miring |
| Font label dan tombol | Fredoka, huruf kapital dengan jarak antarhuruf lebar |
| Font isi | Nunito |
| Bentuk | Garis tepi hijau 2–3 px, sudut membulat, stempel bulat sebagai badge |
| Foto | Close-up dari atas, mepet ke tepi layar; wajib foto produk asli |

Semua font tersedia gratis di Google Fonts. Kontras teks isi dijaga minimal 4,5:1 di layar HP.

## Kebutuhan dari owner

Fase 1 belum bisa diluncurkan sebelum daftar ini lengkap. Semua isi website memakai data asli dari owner; tidak ada harga, ulasan, atau angka yang dikarang.

Konten:

- [ ] Foto produk asli: 3–5 menu andalan dari atas, plus 1 foto meja acara atau hampers
- [ ] Daftar menu: nama, deskripsi singkat, ukuran, harga
- [ ] Jadwal PO: menu apa dibuka hari apa, dan tanggal ambilnya
- [ ] Cerita singkat Dapur Fiku dan arti nama “Fiku”
- [ ] Ulasan asli pelanggan, dengan izin mereka
- [ ] Alamat, titik Google Maps, jam ambil, nomor WhatsApp, akun Instagram

Aturan bisnis yang harus dikonfirmasi:

- [ ] Jam cutoff PO (misalnya H-1 pukul berapa)
- [ ] Kuota pesanan per hari, atau per menu
- [ ] Aturan ubah dan batal pesanan
- [ ] Pengantaran: ada atau tidak, area, dan ongkir
- [ ] Cara bayar: QRIS, transfer, batas waktu bayar
- [ ] Daya tahan produk di suhu ruang dan kulkas
- [ ] Pesanan acara: minimal jumlah dan berapa hari sebelumnya
- [ ] Owner mau pesanan masuk lewat website, atau tetap lewat WhatsApp

## Usulan teknis

Prinsipnya: biaya nol atau minimal, mudah dirawat satu orang, dan Fase 1 bisa ditingkatkan ke Fase 2 tanpa membangun ulang.

| Bagian | Pilihan | Alasan |
| --- | --- | --- |
| Framework | Next.js | Satu codebase untuk halaman statis Fase 1 dan API Fase 2 |
| Hosting Fase 1 | Vercel atau Cloudflare Pages, paket gratis | Cukup untuk situs statis UMKM, HTTPS otomatis |
| Data menu Fase 1 | File JSON di repo | Tanpa database; ganti menu cukup edit satu file |
| Tombol pesan Fase 1 | Link wa.me dengan pesan terisi | Owner tetap kerja di WhatsApp, tanpa backend |
| Database Fase 2 | PostgreSQL | Kuota per tanggal butuh transaksi yang konsisten |
| Pembayaran Fase 2 | QRIS statis dicek manual dulu, Midtrans bila volume naik | QRIS statis gratis; Midtrans otomatis tapi ada biaya per transaksi |
| Admin Fase 2 | Halaman admin sederhana dengan login owner | Owner atur menu, kuota, dan status pesanan sendiri |
| Domain | Domain .com atau .id | Biaya tahunan kecil; bisa ditunda, pakai subdomain gratis dulu |

Risiko utama Fase 2 ada di kuota: dua pelanggan yang memesan slot terakhir bersamaan tidak boleh sama-sama berhasil. Pengecekan kuota dan penyimpanan pesanan harus terjadi dalam satu transaksi database.

## Ukuran keberhasilan

Target angka ditetapkan bersama owner setelah satu minggu pertama berjalan, karena belum ada data dasar.

| Ukuran | Cara mengukur | Fase |
| --- | --- | --- |
| Klik tombol pesan ke WhatsApp | Analitik situs (misalnya event klik di Vercel Analytics) | 1 |
| Pesanan yang masuk lewat website | Pesan WhatsApp berformat dari website, dihitung owner | 1 |
| Pertanyaan berulang di chat | Perkiraan owner sebelum dan sesudah peluncuran | 1 |
| Pesanan selesai lewat checkout | Data pesanan di database | 2 |
| Pesanan bentrok atau melebihi kuota | Harus nol | 2 |

## Rencana kerja

&#91;embedded content: rencana kerja · 4 tahap, 2 gate\]

Durasi di atas adalah perkiraan, bukan komitmen. Fase 2 hanya dimulai bila ada pesanan nyata dari website dan owner setuju pesanan masuk lewat sana.

Langkah berikutnya:

- [ ] Kirim daftar *Kebutuhan dari owner* dan tunjukkan desain di HP
- [ ] Siapkan repo Next.js dan deploy kerangka landing page ke Vercel
- [ ] Isi konten asli begitu owner mengirim bahan, lalu luncurkan Fase 1
