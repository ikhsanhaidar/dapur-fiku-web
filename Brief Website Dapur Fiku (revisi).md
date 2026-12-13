# Brief Website Dapur Fiku

Revisi 13 Des 2026 · @ikhsan

## Ringkasan

Dapur Fiku butuh website sisi pelanggan yang membuat orang paham sistem pre-order (PO) dan memesan tanpa bolak-balik chat. Proyek dibagi dua fase:

- **Fase 1:** landing page dan halaman menu. Tombol pesan membuka WhatsApp dengan pesan yang sudah terisi.
- **Fase 2:** sistem PO penuh (tanggal, kuota, pembayaran, admin). Dikerjakan hanya jika Fase 1 terbukti dipakai.

Tujuan Fase 1:

- Pelanggan paham cara pesan, cutoff, dan aturan PO dalam satu kunjungan.
- Pesanan yang masuk ke owner sudah berisi menu, jumlah, dan tanggal ambil.
- Owner tidak perlu menjawab pertanyaan yang sama berulang kali di WhatsApp.

## Konteks bisnis

Dapur Fiku adalah usaha makanan dan minuman rumahan di Bekasi dengan sistem pre-order: produk dibuat setelah dipesan. Produk yang sudah dibahas dengan owner: jus, kue kering, dan hampers. Tagline *premium dessert & beverages* dipakai sebagai arah brand, daftar produk final mengikuti daftar menu dari owner.

Kondisi saat ini:

- Pelanggan sebagian besar datang dari lingkaran pertemanan dan pembeli lama, lalu memesan lewat WhatsApp Business.
- Pesanan dicatat manual di HP dan Excel. Owner mengerjakan sebagian besar operasional sendiri, dari menerima pesanan, belanja bahan, produksi, sampai pengiriman.
- Cutoff, kuota, harga, dan cara bayar dijelaskan ulang ke tiap pelanggan lewat chat.

Hubungan dengan aplikasi owner: aplikasi pencatatan transaksi dan HPP sedang dibangun tim di folder `frontend/`, `backend/`, dan `ai/` pada repo yang sama. Website ini adalah sisi pelanggan dan **bukan bagian dari use case capstone yang sudah divalidasi owner** (pencatatan suara dan HPP). Status website: **[PERLU KONFIRMASI]** apakah owner sudah menyetujui website ini dan siapa yang mengerjakan.

## Target pengguna

| Pengguna | Kebutuhan utama | Perangkat |
| --- | --- | --- |
| Pelanggan baru (dari teman, Instagram, atau WhatsApp) | Paham cara PO, lihat menu dan harga, langsung pesan | HP |
| Pelanggan lama | Cek menu PO minggu ini dan pesan ulang cepat | HP |
| Pemesan acara atau hampers | Tahu minimal pesanan dan cara menghubungi owner | HP dan laptop |
| Owner Dapur Fiku | Pesanan masuk lengkap dan rapi, lebih sedikit chat berulang | HP |

Catatan: sumber pelanggan baru (Instagram atau bukan) masih asumsi. Owner perlu mengonfirmasi akun Instagram dan dari mana pelanggan biasanya datang.

## Ruang lingkup

| | Fase 1: Landing + pesan via WhatsApp | Fase 2: Sistem pre-order penuh |
| --- | --- | --- |
| Halaman | Landing page, halaman menu | Keranjang, pilih tanggal, konfirmasi, admin owner |
| Cara pesan | Tombol pesan membuka WhatsApp dengan pesan terisi (menu, jumlah, tanggal) | Checkout di website, pesanan tersimpan di database |
| Kuota dan tanggal | Ditulis manual di jadwal PO oleh owner | Kuota per tanggal otomatis, tanggal penuh tidak bisa dipilih |
| Pembayaran | Diurus di WhatsApp seperti sekarang | QRIS statis dengan cek manual, atau Midtrans |
| Update konten | Ubah file data (JSON) di repo | Owner ubah dari halaman admin |
| Data pesanan | Tetap di WhatsApp, owner mencatat ke aplikasi pencatatan seperti biasa | Masuk otomatis ke pencatatan transaksi owner (lihat Usulan teknis) |

**Syarat masuk Fase 2 (gate):** Fase 1 sudah berjalan, ada pesanan nyata dari website dengan jumlah minimum yang disepakati bersama owner, dan owner setuju pesanan masuk lewat website.

Di luar lingkup kedua fase: aplikasi mobile, akun dan login pelanggan, program poin atau loyalty, integrasi GoFood atau GrabFood.

## Halaman dan alur pesan

Desain lima layar versi HP ada di [canvas Website Dapur Fiku](https://claude.ai/artifact/4MoFwnppgiUhR28J6bdhtG), bisa diklik dalam mode Prototype.

**Fase 1**

1. **Landing page:** hero dengan hitung mundur cutoff PO, running text, *Kenapa pre-order*, jadwal PO minggu ini, menu favorit, cara pesan, pesanan acara dan hampers, tentang, ulasan, FAQ, lokasi, dan ajakan pesan.
2. **Menu:** produk per kategori, info cutoff, label menu yang kuotanya penuh, tombol pesan.

**Fase 2**

3. **Keranjang:** jumlah per item, catatan untuk dapur, ringkasan biaya lengkap sebelum checkout.
4. **Pilih tanggal dan data:** tanggal ambil dengan sisa kuota, ambil sendiri atau diantar, nama dan nomor WhatsApp tanpa akun.
5. **Konfirmasi:** nomor pesanan, ringkasan, instruksi bayar QRIS atau transfer, tombol kirim bukti bayar ke WhatsApp.

Di Fase 1, langkah 3 sampai 5 diganti satu tombol yang membuka WhatsApp dengan pesan terisi. Contoh format:

```
Halo Dapur Fiku, saya mau PO:
- [menu] x [jumlah]
Ambil tanggal: [tanggal]
Nama: [nama]
(dari website)
```

Baris "dari website" dipakai untuk menghitung pesanan yang berasal dari website (lihat Ukuran keberhasilan).

### Catatan dari prototype

Hasil membandingkan prototype lima layar dengan brief ini:

1. **Tombol utama landing.** "Lihat menu & pre-order" di prototype menuju layar Menu. Di Fase 1, tombol itu menuju halaman menu statis yang tiap produknya punya tombol WhatsApp. Layar Keranjang, Tanggal, dan Konfirmasi baru dipakai di Fase 2.
2. **Link WhatsApp.** Semua tautan `wa.me` di prototype masih kosong. Saat dibangun, tautan harus membawa pesan terisi dengan baris "(dari website)" seperti contoh di atas.
3. **Biaya kemasan.** Keranjang dan Konfirmasi menampilkan baris "Kemasan", tapi data ini belum ada di model `Product`. Berlaku hanya jika owner memang menarik biaya kemasan (lihat *Kebutuhan dari owner*).
4. **Kategori dan tagline.** Placeholder `[Dessert]` dan `[Minuman]` diganti kategori sesuai produk owner (jus, kue kering, hampers). Tagline "Premium dessert & beverages" dipertahankan atau diganti sesuai keputusan owner.
5. **Tanda fase.** Layar 3 sampai 5 diberi label "Fase 2" di prototype. Fase 1 membutuhkan satu varian Menu yang berakhir di WhatsApp.

Belum diperiksa: foto produk di prototype masih placeholder (hanya logo yang terpasang), dan angka H+1 sampai H+5 serta cutoff pukul 18.00 hanya contoh.

## Brand dan arah desain

Arah: berani, bernuansa stempel vintage seperti logo, tetap premium. Referensi pola pre-order: Magnolia Bakery dan Levain Bakery. Referensi gaya visual: Tacos Aqui (running text, hitung mundur, bingkai tebal, satu kata ditekankan).

| Elemen | Ketentuan |
| --- | --- |
| Warna utama | Hijau tua #1B3F12 (teks, tombol, blok gelap) |
| Warna aksen | Mustard #E8A41C dari logo, dipakai terbatas |
| Latar | Krem kertas #F7EEDB dengan tekstur titik halus |
| Font judul | Fraunces, satu kata per judul dibuat miring |
| Font label dan tombol | Fredoka, huruf kapital, jarak antarhuruf lebar |
| Font isi | Nunito |
| Bentuk | Garis tepi hijau 2–3 px, sudut membulat, stempel bulat sebagai badge |
| Foto | Close-up dari atas, mepet ke tepi layar; wajib foto produk asli |

Semua font gratis di Google Fonts. Kontras teks isi minimal 4,5:1 di layar HP. Mustard di atas krem tidak memenuhi kontras ini, jadi mustard hanya untuk elemen dekoratif atau teks besar, bukan teks isi.

Gaya ini sengaja berbeda dari aplikasi owner (yang memakai font dan tema sendiri). Yang dipakai bersama hanya logo `logo-dapur-fiku.png`.

## Kebutuhan dari owner

Fase 1 belum bisa diluncurkan sebelum daftar ini lengkap. Semua isi website memakai data asli dari owner; tidak ada harga, ulasan, atau angka yang dikarang.

**Konten**

- [ ] Foto produk asli: 3–5 menu andalan dari atas, plus 1 foto meja acara atau hampers
- [ ] Daftar menu: nama, deskripsi singkat, ukuran, harga (harga yang tampil harus sama dengan harga jual di aplikasi pencatatan owner)
- [ ] Jadwal PO: menu apa dibuka hari apa, dan tanggal ambilnya
- [ ] Cerita singkat Dapur Fiku dan arti nama "Fiku"
- [ ] Ulasan asli pelanggan, dengan izin mereka
- [ ] Alamat, titik Google Maps, jam ambil, nomor WhatsApp, akun Instagram

**Aturan bisnis yang harus dikonfirmasi**

- [ ] Jam cutoff PO (misalnya H-1 pukul berapa)
- [ ] Kuota pesanan per hari atau per menu
- [ ] Aturan ubah dan batal pesanan
- [ ] Pengantaran: owner sudah mengatur pengiriman sendiri, jadi yang perlu dipastikan adalah area, ongkir, dan apakah ditampilkan di website
- [ ] Cara bayar: QRIS, transfer, batas waktu bayar
- [ ] Biaya kemasan: ada atau tidak, dan berapa
- [ ] Daya tahan produk di suhu ruang dan kulkas
- [ ] Pesanan acara: minimal jumlah dan berapa hari sebelumnya
- [ ] Owner mau pesanan masuk lewat website, atau tetap lewat WhatsApp

## Usulan teknis

Prinsip: biaya nol atau minimal, mudah dirawat, Fase 1 bisa naik ke Fase 2 tanpa membangun ulang, dan tidak membuat dua backend untuk satu usaha.

Stack aplikasi owner saat ini: frontend React + Vite, backend Express + Prisma + PostgreSQL, layanan AI FastAPI. Website pelanggan sebaiknya mengikuti stack yang sama, kecuali ada alasan jelas.

| Bagian | Pilihan | Alasan |
| --- | --- | --- |
| Framework website | React dengan Next.js (static export di Fase 1) | Pratinjau link (Open Graph) dan SEO untuk dibagikan lewat WhatsApp dan Instagram. Tim sudah memakai React. Alternatif: Vite + React bila pratinjau link dianggap tidak penting |
| Hosting Fase 1 | Vercel atau Cloudflare Pages, paket gratis | Cukup untuk situs statis UMKM, HTTPS otomatis |
| Data menu Fase 1 | File JSON di repo | Tanpa database; ganti menu cukup edit satu file |
| Tombol pesan Fase 1 | Link `wa.me` dengan pesan terisi | Owner tetap kerja di WhatsApp, tanpa backend |
| Backend Fase 2 | **Perluas backend Express yang ada** dengan endpoint publik (menu, kuota, buat pesanan), bukan API Next.js baru | Satu database, satu tempat aturan bisnis. Endpoint publik wajib punya rate limit dan validasi (zod, seperti route yang ada) |
| Database Fase 2 | PostgreSQL yang sama (Prisma) | Kuota per tanggal butuh transaksi yang konsisten |
| Pembayaran Fase 2 | QRIS statis dicek manual dulu, Midtrans bila volume naik | QRIS statis gratis; Midtrans otomatis tapi ada biaya per transaksi |
| Admin Fase 2 | Halaman admin dengan login owner, memakai auth yang sudah ada | Owner atur menu, kuota, dan status pesanan sendiri |
| Domain | .com atau .id | Biaya tahunan kecil; bisa ditunda, pakai subdomain gratis dulu |

### Kecocokan dengan aplikasi owner (hasil membaca repo)

Sudah ada dan bisa dipakai ulang:

- `Product` (nama, kategori, harga): bisa jadi sumber menu, supaya harga di website dan di pencatatan tidak berbeda.
- `Transaction` (jenis penjualan, nama pelanggan, status bayar `lunas` / `menunggu`, tanggal) dan `TransactionItem`: bentuknya sudah cocok untuk menampung pesanan PO.

Belum ada dan perlu ditambah di Fase 2:

- Deskripsi, foto, ukuran, dan status aktif/tersedia pada `Product`.
- Tanggal ambil, nomor WhatsApp pelanggan, metode ambil/antar, dan status pesanan (baru, dikonfirmasi, selesai, batal) pada pesanan.
- Tabel kuota per tanggal atau per menu.
- Nilai sumber `website` pada `Transaction.source` (sekarang hanya `manual` dan `voice`).
- Pemisahan akses: backend sekarang mewajibkan `userId` pemilik di setiap transaksi dan semua route dilindungi login. Pesanan dari pelanggan tanpa akun harus masuk lewat endpoint publik terpisah, dan dicatat atas nama akun owner.

Catatan: ini dasar pertimbangan arsitektur, bukan komitmen. Fase 1 tidak menyentuh backend sama sekali.

### Risiko utama Fase 2: kuota

Dua pelanggan yang memesan slot terakhir bersamaan tidak boleh sama-sama berhasil. Pengecekan kuota dan penyimpanan pesanan harus terjadi dalam satu transaksi database (misalnya pengurangan kuota bersyarat `sisa >= jumlah` di dalam transaksi Prisma), dan diuji dengan permintaan paralel.

## Ukuran keberhasilan

Target angka ditetapkan bersama owner setelah satu minggu pertama berjalan, karena belum ada data dasar. Yang perlu disepakati sebelum peluncuran adalah **cara mengukurnya**, bukan angkanya.

| Ukuran | Cara mengukur | Fase |
| --- | --- | --- |
| Klik tombol pesan ke WhatsApp | Event klik di analitik situs (misalnya Vercel Analytics) | 1 |
| Pesanan yang benar-benar masuk dari website | Pesan WhatsApp berformat yang memuat baris "dari website"; owner menghitung mingguan | 1 |
| Rasio klik ke pesanan | Pesanan dari website ÷ klik tombol, per minggu | 1 |
| Pertanyaan berulang di chat | Perkiraan owner sebelum dan sesudah peluncuran (hitung sampel satu minggu di tiap periode) | 1 |
| Pesanan selesai lewat checkout | Data pesanan di database | 2 |
| Pesanan bentrok atau melebihi kuota | Harus nol | 2 |

## Rencana kerja

Dua gate memisahkan empat tahap. Durasi adalah perkiraan, bukan komitmen. **[PERLU DISESUAIKAN]**: bagian ini sebelumnya berupa konten tersemat yang tidak terbaca, jadi tahap dan durasi di bawah perlu dicocokkan dengan versi aslinya.

| Tahap | Isi | Syarat lanjut |
| --- | --- | --- |
| 1. Persiapan | Kirim daftar kebutuhan ke owner, tunjukkan desain di HP, siapkan repo dan deploy kerangka ke Vercel | Gate 1: daftar *Kebutuhan dari owner* lengkap |
| 2. Isi dan peluncuran Fase 1 | Isi konten asli, uji di HP, luncurkan | |
| 3. Pengamatan | Jalankan minimal satu minggu, kumpulkan metrik Fase 1, tetapkan target bersama owner | Gate 2: ada pesanan nyata dari website dan owner setuju pesanan masuk lewat website |
| 4. Fase 2 | Backend publik, kuota, pembayaran, admin | |

Fase 2 tidak dimulai bila Gate 2 belum terpenuhi.

Langkah berikutnya:

- [ ] Konfirmasi status website dengan owner dan tim (lihat Konteks bisnis)
- [ ] Kirim daftar *Kebutuhan dari owner* dan tunjukkan desain di HP
- [ ] Siapkan repo website dan deploy kerangka landing page ke Vercel
- [ ] Isi konten asli begitu owner mengirim bahan, lalu luncurkan Fase 1
