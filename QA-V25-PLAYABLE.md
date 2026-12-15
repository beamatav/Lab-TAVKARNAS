# Pengujian LAB TAV KARNAS V25 PLAYABLE PREVIEW

**Hasil** — Kedua robot mencapai FINISH, Studio dan ruang lab menggunakan posisi yang sama, dan uji pemulihan berhasil. Status tetap **PREVIEW** sampai pemilik mencoba di HP asli. Tidak ada push, merge, deployment, atau perubahan pengaturan GitHub Pages.

## Fondasi dan metode

- [main · 2889418c25536a613ca254af4e1f18f7463ae4d4](https://github.com/beamatav/Lab-TAVKARNAS/commit/2889418c25536a613ca254af4e1f18f7463ae4d4) diperiksa ulang. SHA-256 halaman awal situs publik dan index.html dasar sama, `395d2b79d2a472622391f22cf89b93a7ff52be112da30c2606b3929e344b581b`. Delapan berkas situs dari pemulihan V24 cocok dengan commit tersebut. Pekerjaan dilakukan di salinan terpisah.
- Audit V24 mencakup TAVBoot, TAVExperience, loader model, renderer, penghubung PC, Desktop Engine, CSS, Studio serta empat modul robot yang tersisa. Dokumentasi lama dibaca sebagai riwayat. V24 memuat lab secara mandiri, sedangkan modul robot lama belum terpasang pada siklus pemuatan itu. Perubahan mempertahankan kontrak desktop 24 dan pola pemuatan V24. File inti dari paket V25 Preview lama tidak dipasang.
- Server lokal HTTP dengan subpath `/Lab-TAVKARNAS/`, Chromium 156 headless, Playwright, Linux, dua vCPU, WebGL 1 lewat ANGLE SwiftShader, DPR 1. Pengujian mencakup desktop dengan mouse 1190 × 680, emulasi sentuh Pixel 5 Android 11 pada 844 × 390, ukuran tambahan 812 × 375 dan 889 × 400, serta portrait 390 × 844.
- Pemuatan, PC, aplikasi, printer dari PC, TV, pemulihan dan kontrol utilitas dijalankan di browser. Untuk memeriksa koordinat, perubahan tekstur, kondisi tombol, waktu dan kegagalan tertentu, sebagian tes memakai instrumentasi lokal dengan langkah animasi terkontrol. Matriks fisika dijalankan dengan Node.js pada modul aktual dan data piksel asli. Instrumentasi hanya ada pada alat uji.

## Pemuatan dan kinerja

| Uji | V24 Recovery | V25 Playable |
|---|---:|---:|
| Cold load hingga tombol mulai tersedia, uji berurutan | 11,11 detik | 8,96 detik |
| Median 14 interval requestAnimationFrame | 2071,5 ms | 2208,5 ms |
| Konteks WebGL unik saat masuk lab | 2 | 2 |
| Kode galat WebGL saat diperiksa | 0 | 0 |
| Permintaan HTTP berhasil selama audit lengkap, termasuk desktop guru | 66 | 70 |

Pengukuran dilakukan pada 844 × 390, sekali per versi. Uji WebGL lain dimulai ketika pengukuran akhir V25 masih berjalan. Perender perangkat lunak sangat lambat dan waktu antarbingkai berfluktuasi. Dalam audit terpisah dengan beban VM yang berbeda, V24 siap setelah 17,45 detik dan V25 setelah 31,48 detik. Angka ini tidak bisa dipakai untuk menjanjikan FPS, waktu boot, atau konsumsi daya di Android. Setiap sampel mentah disimpan dalam arsip bukti. Pada kedua audit, joystick bergeser 32 piksel ke atas, demo Kingroon aktif dan slide PC Guru tampil di TV. Pada log awal V24, jumlah ikon dibaca terlalu dini. Aplikasi Presentasi kemudian berhasil dibuka. Tes berikutnya menunggu sepuluh ikon tersedia.

- Satu loop utama lab menggerakkan simulasi ruang 3D. Langkah fisika 1/120 detik dengan batas 18 langkah per frame. Antarmuka dan pengiriman data rutin dibatasi 8 Hz. Latihan 2D memiliki animasi lokal saat dijalankan dan dijeda ketika disembunyikan. Tidak ada konteks WebGL baru untuk robot. PC dimuat saat diduduki.
- **Lulus** — Pemeriksaan Node pada 28 berkas JS dan 14 skrip dalam HTML, referensi 35 berkas CSS/JS, serta 81 GET yang mencakup halaman, OS, Studio dan isi aset selain berkas penanda kosong. HTTP 200 dan hash isi cocok. Tidak ditemukan exception JS tak tertangani pada alur normal yang diuji.
- **Lulus** — Sepuluh URL lama dimuat ke cache lebih dulu. Buka ulang V25 dan refresh di 812 × 375 menghasilkan 138 respons, tanpa permintaan ulang URL lama atau HTTP gagal. Pengukuran masing-masing 7,11 dan 8,54 detik. Revisi berkas baru `25p1`.
- **Lulus dengan galat yang sengaja disuntikkan** — HTTP 404 untuk meja.glb menampilkan nama aset, tahap dan Muat ulang. robot-drive.js hilang tetap mengizinkan masuk serta inspeksi lama, lalu Coba lagi memulihkan panel tunggal. Desktop hilang dan halaman Studio hilang masing-masing dapat dipulihkan. Log 404 ada di fault.log. TAVBoot identik termasuk pengawas 60 detik. Durasi penuh pengawas tidak diukur dengan jaringan macet.

## Dua robot di lantai

| Skenario | Hasil terukur |
|---|---|
| Auto pada masukan 30, 60 dan 120 Hz | Posisi dan pembacaan pada detik ke-4 sama persis pada ketiga laju. Merah x −1,73156 dan z 1,21221. Biru x 0,36209 dan z 0,84784. |
| FINISH dengan setelan awal | Merah 12,792 detik simulasi di x −0,69183 dan z −1,36084. Biru 15,492 detik di x 0,63539 dan z −1,45458. Keduanya FINISHED dan satu lap pada setiap laju. |
| Variasi setelan | 27 kombinasi kecepatan 0/58/100, respons 0/56/100 dan jangkauan 0/50/100, masing-masing serentak, merah dahulu dan biru dahulu. Semua 81 skenario berakhir dengan kedua robot finis. |
| Kalibrasi tekstur | Pada toleransi satu piksel, 786 dari 798 sampel jalur merah dan 907 dari 916 sampel biru mengenai tinta gelap. Masker per jalur memilih cabang dan menjembatani celah pada cincin putih serta marka berwarna. |
| Pergeseran awal −0,06 dan +0,06 pada sumbu x | Kedua robot membaca [0, 0, 0.7, 0.4, 0] dan [0, 0.4, 0.7, 0, 0]. Selisih motor kiri dikurangi kanan sesudah 0,05 detik berubah dari +0,24148 menjadi −0,24148. Semua empat percobaan finis. |
| Garis hilang | Offset 0,75 menghasilkan PAUSED, pesan Garis hilang dan kedua motor nol. Tekstur putih kosong juga menghentikan kedua robot. |
| Tabrakan dan sesi | Pada uji browser terkontrol, reset setelah kedua robot finis mengembalikan semua nilai buffer mesh ke nilai awal. Uji mundur ke robot lain berhenti pada selisih z 0,39457 dengan pesan Batas aman. Jeda satu, lanjut, reset satu tanpa menghentikan pasangannya, Stop semua, Duo dan Reset semua lulus. |

Data sensor berasal dari bagian mat 512 × 512 pada atlas asli. Posisi dihitung dari kecepatan roda kiri dan kanan. Titik pada jalur asli dipakai untuk memilih cabang saat menyiapkan peta pembacaan serta mengenali gerbang finis. Pada setiap langkah, pengendali Auto menerima sinyal sensor. Waktu simulasi dapat tertinggal dari jam nyata jika perender lambat.

## Kendali, kamera dan suara

- **Lulus** — Buka dari menu lokasi, tombol dekat lintasan dan ketukan pada robot. Uji empat kamera, panel Manual pada 812 × 375, 844 × 390, 889 × 400 dan 1280 × 720. Pusat tombol yang tampil dapat disentuh dan berada dalam layar. Buka-tutup delapan kali menyisakan satu panel.
- **Lulus** — WASD, panah, lepas tombol, sentuhan selesai, pembatalan sentuhan, blur, perubahan visibilitas yang disimulasikan dan keluar panel. Input avatar tetap nol saat mengemudi, lalu kamera, joystick dan gerakan avatar pulih. Stop semua dekat lintasan juga diuji. Portrait memberi arahan memutar HP. Keluar fullscreen lalu kembali ke landscape mengaktifkan lab.
- **Lulus** — Ketiga slider mengubah nilai simulasi. Dengan kecepatan dinaikkan dari 30 ke 97, frekuensi osilator yang diamati naik dari 88,63 menjadi 93,17 Hz. Mute dan Stop semua mengakhiri sumber bunyi. Saat pembuatan osilator sengaja digagalkan, Duo tetap aktif. Suara speaker fisik belum dinilai.

## Robot Studio, sesi dan editor

- **Lulus** — PC 01, 02, 03, 04, 05, 06 dan Guru membuka Studio dan mendapat konfirmasi Lab 3D Terhubung. Perintah Duo dari PC 03 diteruskan ke kedua robot. PC 04 mendapat keadaan terkini dan dapat menjeda lalu melanjutkan. Auto bergerak setelah berdiri dan kedua robot dapat finis. Manual berhenti saat berdiri atau jendela diminimalkan.
- **Lulus** — Satu balasan perintah dan delapan pembaruan berkala dalam satu detik simulasi terkontrol. x, z dan waktu kedua robot pada pesan terakhir sama dengan keadaan di lab. Origin salah, sumber berbeda, versi salah, kanal lama, kunjungan lama, frame nonaktif dan urutan berulang tidak menggerakkan robot. Lima masukan tidak sah mendapat balasan negatif, termasuk NaN dan Infinity.
- **Lulus** — Pada jeda render 5,8 detik PC guru tetap terhubung setelah empat permintaan konfirmasi. Ketika balasan ke Studio benar-benar diblokir, kendali Manual berhenti, keterangan Koneksi terputus muncul dan latihan lokal tetap tersedia. Setelah balasan dipulihkan, Coba Lab 3D kembali tersambung, Duo berjalan dan Stop semua bekerja. Pengiriman data rutin berhenti saat beralih ke tab latihan lokal.
- **Lulus** — Studio mandiri menampilkan Latihan lokal 2D. Oval, Technical, S-Bend, Run, Pause dan Reset diuji. Lima titik khusus lewat sentuh menjadi empat setelah Undo. Save, Load, Export, Import, Run dan Reset lulus. Lima berkas tidak valid ditolak, termasuk JSON rusak, 61 titik, parameter di luar batas, versi salah dan titik tidak valid. Latihan dijeda saat desktop terkunci.

## Pemeriksaan fitur sebelumnya

| Area | Bukti lulus |
|---|---|
| TAV OS | Sepuluh aplikasi dibuka. Calculator memberikan 42 untuk 6 × 7 di ketujuh PC. Arduino IDE memeriksa dan menjalankan simulasi. Circuit Studio berjalan dan berhenti. File Explorer membuat folder. Notepad menyimpan dan membuka catatan. Browser mencari konten lokal. Settings mengganti tema. Robot Studio, Slicer dan Presentasi diuji terhubung. Penguncian, minimisasi, tutup, shutdown dan boot ulang diuji. |
| Creality dan Kingroon | Dua pekerjaan dikirim dari PC 03 setelah memulai Duo, dijeda dan dilanjutkan. PC 04 melihat keduanya selesai. Lihat printer membuka Kingroon dan ganci KARNAS bisa diambil. Tes ruang memeriksa demo kedua printer, tiga model, nama, pembatalan, pengambilan, pemindahan dan rak penuh sembilan hasil. Setelah satu dihapus, delapan hasil bertahan saat dimuat ulang. |
| TV dan tekstur | Guru memperoleh CONNECTED lalu RESTORED. Siswa 03 hanya mendapat PRATINJAU. Perbandingan WebGL atas atlas 4096 × 2048 menemukan 262.135 piksel berubah pada bidang TV, nol di luar TV. Setelah reset Safety Gate, selisih di seluruh atlas nol. |
| Lab | Pintu dan collision, menu lokasi, joystick, mode HD/Ringan, fullscreen, freezer, dispenser, jendela, remote Gree dan LCD kosong saat mati lulus. Pemeriksaan visual di pintu masuk memperlihatkan rak sepatu. Geometri dan tekstur lama tetap ada. |
| Meja servis | Interaksi peralatan virtual, undo, daya, kamera, tujuh misi, pengembalian benda, audio dan 20 reset berulang lulus. |

## Temuan selama pengujian

1. Panel Manual di jendela pendek sempat terpotong. Tata letak diperbaiki lalu diperiksa lagi pada 812 × 375.
2. Satu uji desktop sempat kehilangan koneksi di PC guru akibat jeda pembaruan. Studio kini meminta konfirmasi status melalui sesi aktif sebelum berpindah ke latihan. Ulang desktop dan uji pemutusan terkontrol lulus.
3. Percobaan rotasi awal masih mengunci landscape di fullscreen. Uji diulang setelah keluar dari fullscreen. Pada uji gangguan sesi pertama, pencegat pesan dipasang terlambat sehingga tidak membuktikan koneksi putus. Uji ulang menghitung pesan yang diblokir langsung di iframe sebelum listener aplikasi berjalan.

## Distribusi dan batas verifikasi

Patch sekitar 0,8 MB ini mengganti 11 file situs, menambahkan tiga dokumen dan satu manifest, tanpa penghapusan. Dari 103 berkas dasar, 92 identik termasuk seluruh 50 entri di assets. Isi sepuluh aplikasi tertanam dan wallpaper sama. Pemeriksaan CRC, pencocokan SHA-256, pemasangan di salinan bersih menjadi 107 berkas serta pemulihan ke 103 berkas dilakukan saat pengemasan. Lihat MANIFEST-V25-PLAYABLE.tsv, VERIFIKASI.txt untuk ukuran dan hash arsip final, serta BUKTI-UJI-V25-PLAYABLE.zip untuk rekaman pengujian terpisah.

**Belum diuji** — HP fisik, kualitas audio speaker, GPU perangkat, konsumsi baterai dan suhu, penggunaan lama, semua kombinasi browser, kehilangan konteks grafis sungguhan, serta V25 di situs publik. Pemeriksaan gambar terbatas pada sudut dan momen yang direkam, sehingga flicker sesaat pada GPU lain masih perlu diamati. GitHub Pages tetap menjalankan versi pemilik. Gunakan langkah uji di UPDATE-GUIDE-V25-PLAYABLE.md sebelum menetapkan stabil.
