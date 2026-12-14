# QA · LAB TAV KARNAS V25 Preview

**Keputusan rilis — siap diuji pada salinan commit pembanding. Rilis untuk V24 STABLE masih tertahan.** Tidak ada push atau deployment.

## Dasar dan lingkungan

- Pemeriksaan GitHub menemukan `main` pada [0cd2ef20cb3e1353f967797de0aab4293545599c](https://github.com/beamatav/Lab-TAVKARNAS/commit/0cd2ef20cb3e1353f967797de0aab4293545599c). Halaman publik merespons HTTP 200. Isi `index.html` identik dalam perbandingan SHA-256. Keduanya menunjukkan V23.1. Tidak ditemukan situs V24 terintegrasi di sumber yang diperiksa.
- ZIP masukan berisi sepuluh HTML. Engine desktop menyebut V24 dan memuat sepuluh aplikasi, termasuk kalkulator tertanam. Arsip tersebut tidak berisi salinan lab, `js/lab.js` atau aset game V24. Karena itu pengujian di bawah hanya berlaku untuk kombinasi repo pembanding dan aplikasi yang dilampirkan.
- Sebelum integrasi robot, game dasar berhasil dimuat dengan 21 entri menu termasuk placeholder. Semua aplikasi desktop asli terbuka, pratinjau robot lokal berjalan. Saat memeriksa HTML mentah, konsol mencatat dua 404 tanpa pengecualian JavaScript. Hal ini tidak terulang pada pemeriksaan aplikasi dalam paket akhir.
- Chromium 156 headless di Linux dengan WebGL SwiftShader, server HTTP lokal di bawah jalur subfolder. Uji PC memakai mouse dan keyboard otomatis. Layar sentuh diemulasikan dengan Playwright serta event sentuhan Chromium. Uji algoritme terpisah menggunakan Node.js 24. Tidak ada sambungan perangkat fisik.

## Gerak dan sensor · lulus pada kasus berikut

| Uji | Hasil yang diamati |
|---|---|
| Kalibrasi ke lantai | Sampel setiap dua piksel sepanjang ruas. 381/381 merah dan 439/439 biru menemukan garis gelap dalam radius satu piksel per sumbu. Lingkaran persimpangan dan area ujung dikecualikan dari hitungan garis. Pusat gerbang diperiksa terpisah. RGB merah (183,42,52) pada (250,94), biru (31,91,190) pada (400,68). |
| Bukti kemudi dari sensor | Geser posisi awal setiap robot −0,06 dan +0,06 satuan dunia. Setelah 0,05 detik, pembacaan berubah dari `[0, 0, 0.8, 0.4, 0]` ke `[0, 0.4, 0.8, 0, 0]`. Selisih kecepatan roda kiri dikurangi kanan berubah tanda dari +0,24148 menjadi −0,24148. Keempat percobaan kembali ke jalur dan finis. |
| Garis hilang | Kedua robot diputar dan dijauhkan dari garis secara manual. Saat Auto tidak mendapatkan garis kembali, status menjadi PAUSED dan kedua motor berhenti. |
| Duo dan urutan finis | Uji semua kombinasi kecepatan 0/58/100, respons 0/56/100, jangkauan 0/50/100. Dua robot memakai setelan yang sama pada tiap percobaan. Semua 27 uji bersama menghasilkan 54 finis. Semua 27 uji merah dahulu dan 27 uji biru dahulu juga berhasil. Masing-masing mencatat satu lap. Menyeberang dari arah terbalik tidak mencatat lap. |
| Langkah waktu | Snapshot gerak pada detik ke-4 identik untuk masukan simulasi 30, 60 dan 120 kali per detik. Ini uji determinisme, bukan angka FPS perangkat. |
| Kontrol dan batas | Maju, mundur, belok dua arah, lepas input, kedaluwarsa perintah, jeda, lanjut, stop, reset independen, tabrakan antarbodi dan batas mat diuji. Konfigurasi di luar rentang, NaN, tipe salah dan aksi asing ditolak. |

**Koreksi selama pengujian.** Batas lingkaran awal menghalangi robot biru ketika merah telah berhenti di gerbangnya. Setelah diganti dengan pemeriksaan poligon yang mengikuti roda dan bodi, rangkaian uji kedua urutan finis di atas lulus.

## Browser dengan waktu berjalan normal

- PC 964 × 589 — Buka Studio dari PC 03. Perintah Mulai menghasilkan RUNNING, waktu bertambah, indikator motor kiri 57% terbaca pada sampel 0,7 detik. Jeda berhasil. Percobaan mengulang ID, nilai kecepatan 150, aksi asing dan pesan sesi lama tidak mengubah PAUSED atau nilai 58. Pindah ke PC guru, pesan simulasi dari frame lama atau origin lain tidak menjalankan robot. Perintah dari Studio aktif berhasil. Tombol Stop semua bekerja setelah berdiri. W menggerakkan biru dalam Manual, lepas W mengembalikan READY. Tidak ada error konsol, runtime, atau HTTP yang terdeteksi dalam sesi ini.
- PC 980 × 604 — Fullscreen, menu, tutup freezer, progres air dan reset dispenser, buka dan reset jendela, LCD remote AC kosong saat mati, perubahan angka saat aktif dan LCD kosong lagi setelah dimatikan lulus.
- Studio mandiri 928 × 435 — Lab 3D dinonaktifkan dan label pratinjau lokal muncul. Preset technical, S dan oval, simulasi lokal, jeda, reset, tambah titik, undo, hapus, simpan dan buka ulang diuji. Titik di luar batas, koordinat tidak valid, jumlah di luar 3–60 dan jalur degeneratif ditolak.

## Browser dengan waktu simulasi terkendali

Untuk rangkaian ini, alat uji mengendalikan jadwal frame di memori dan membaca keadaan internal. WebGL serta antarmuka berjalan di Chromium. Alat uji maupun pengubah waktu tidak masuk patch.

- **844 × 390** — Mode Atas, Samping dan Ikuti dilihat dari tangkapan layar. Jeda merah, manual biru tanpa menggerakkan avatar, reset biru independen, setelan, Duo sampai kedua FINISHED, pengembalian kamera dan lima kali masuk/keluar tanpa panel ganda lulus.
- **812 × 375** — Fullscreen, seret satu jari, cubit dua jari, tombol arah sentuh merah dan biru, berhenti setelah dilepas, reset dan keluar lulus. Esc mempertahankan perjalanan Auto. Stop semua menghentikannya. Tombol servis masih tersedia.
- **854 × 400** — Studio di PC 03 mengatur kecepatan biru ke 74. Posisi biru berubah dalam model game, merah tetap diam. Berdiri membiarkan Auto berjalan. Kembali ke PC dapat menjeda. Berdiri saat Manual menghentikan roda merah. PC guru dapat memilih dan menghentikan robot. Beralih ke editor lokal dan kembali ke Lab 3D lulus.
- **850 × 396** — Dua pekerjaan cetak aktif terus maju saat robot bergerak di Robotics Lab dan saat membuka PC. Respons Jeda dengan ID 1 berisi persetujuan dan PAUSED. Posisi X/Z, waktu dan kelima nilai sensor dari pesan telemetri sama persis dengan keadaan robot di game. Kedua pekerjaan masih PRINTING setelah berdiri.
- **PC dan TV** — Keenam meja siswa memunculkan nomor PC yang sesuai. Isi Notepad yang belum disimpan tetap ada setelah berpindah ke guru dan kembali dalam tab yang sama. Kesepuluh aplikasi desktop dibuka di dalam lab. Pada 998 × 566, Presentation Center mengubah 262.135 piksel area TV dan 0 piksel di luarnya. Setelah reset, pembacaan kembali seluruh tekstur WebGL 2048 × 2048 identik dengan sebelum slide ditampilkan.
- **Regresi** — Cek navigasi dan tabrakan, pintu, arah dan tombol remote AC, mode ringan, demo Kingroon dan Creality, tap robot lama, workshop, misi lama, undo, reset, mute dan status audio lulus. Sesi ini mencatat 28 GLB dimuat tanpa kegagalan HTTP. Data aset asal termasuk rak sepatu dipertahankan.
- **720 × 360** — Virtual Slicer game, validasi nama ganci, empat pilihan font, tiga model, kedua antrean, jeda, lanjut, batal, ambil hasil, penempatan, sembilan slot, tolak rak penuh, hapus satu dan muat ulang delapan pajangan dari penyimpanan lokal lulus.

## Pemeriksaan patch

- Sintaks 28 file JS dan dua skrip inline diperiksa dengan Node. Seluruh 35 jalur CSS/JS dari HTML terhubung ke berkas lokal. Jalur Desktop Engine, Robot Studio dan atlas lantai diperiksa. Sembilan aplikasi lain serta wallpaper di data desktop cocok dengan isi lampiran.
- 84 dari 86 file awal tetap identik, termasuk seluruh 50 entri di `assets/`. Hanya dua file lama diganti. Ada sepuluh file situs baru dan tiga dokumen baru. Tidak ada penghapusan atau workflow baru.
- Uji CRC ZIP serta pemasangan ke salinan bersih dari commit pembanding membandingkan nama dan SHA-256 seluruh 99 berkas terhadap folder uji. Setiap berkas individual sesuai dengan versi di dalam ZIP dan berukuran di bawah 25 MiB.

## Batas verifikasi

- **Belum terpenuhi** — persetujuan stabilitas V24 terintegrasi, kompatibilitas dengan protokol tambahan yang mungkin hanya ada di V24, serta regresi penuh pada versi itu. Diperlukan commit atau salinan situs V24 untuk menyelesaikannya.
- **Batas fitur** — Editor kustom hanya mempratinjau di 2D. TAV Slicer dalam desktop mengikuti versi yang dilampirkan. Virtual Slicer game yang mengendalikan printer lab tetap terpisah. Data jendela PC yang belum disimpan hanya bertahan selama tab masih hidup. Pengujian membuka aplikasi tidak mencakup setiap fungsi internalnya.
- **Belum diuji** — Android fisik, performa GPU HP, konsumsi daya, RAM dan kestabilan sesi panjang, browser lain, kualitas suara melalui speaker, semua lintasan kamera dan kondisi flicker, serta publikasi GitHub Pages. Jangan memakai angka uji simulasi sebagai jaminan performa HP.

