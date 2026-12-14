# QA · LAB TAV KARNAS V23.1

## Ruang lingkup

- Pembanding langsung adalah isi `Lab-TAV-V23-PATCH.zip` di atas V22 [0906f033dd788302b0338e9eae2b0c777bd758f1](https://github.com/beamatav/Lab-TAVKARNAS/commit/0906f033dd788302b0338e9eae2b0c777bd758f1). SHA-256 ZIP V23 adalah `de1bad9283981a0047fa08eecdbb01ff7b2536811d5159d9dc1300d5bd759dd9`. Saat diperiksa, HTML live sama dengan HTML commit V22 tersebut.
- Pengujian lokal memakai server HTTP pada subjalur `/Lab-TAVKARNAS/`, Chromium headless, Playwright dan WebGL SwiftShader. Uji desktop memakai klik antarmuka pada halaman asli. Untuk memeriksa posisi, status internal dan pengulangan animasi, sebagian uji emulasi mengendalikan waktu frame melalui salinan skrip di browser. Instrumen uji tidak masuk patch.
- Gambar pratinjau adalah tangkapan layar hasil render di Chromium. Pengujian regresi dilakukan selama revisi. Uji lokasi PC dan rak diulang setelah penyesuaian terakhir pada arah kamera.

## Hasil

| Pemeriksaan | Hasil | Bukti atau cakupan |
|---|---|---|
| Berkas | Lulus | Empat file situs berubah, tiga dokumen baru, 81 file identik dengan V23, tanpa penghapusan. Seluruh aset asli tetap sama. |
| Sintaks dan jalur | Lulus | 23 berkas JavaScript lolos `node --check`. Sebanyak 27 referensi CSS/JS lokal di HTML terpetakan. Nama aset dan dependensi diperiksa. |
| GLB | Lulus | Keenam GLB lingkungan dibandingkan byte demi byte dengan ZIP asal. Header, indeks segitiga, koordinat, node dan sumber daya tertanam diperiksa. Semua enam model berhasil dimuat bersama scene lab. |
| Kursi | Lulus | Enam posisi mengikuti monitor, satu posisi mengikuti titik duduk servis. Ada satu kursi lagi di bawah dispenser. Ketujuh pusat kursi baru menahan pemain. Jarak minimum ke tepi meja PC sekitar 7,1 cm dan meja servis sekitar 9,2 cm. |
| Navigasi | Lulus | Titik berdiri pada 12 lokasi dasar, tiga lokasi V23 dan tempat koleksi cetak berada di luar penghalang. Uji berjalan ke kursi servis berhenti di batasnya. Pintu dapat dibuka dan ditutup. |
| Rak dan sepatu | Lulus | Lima tingkat, delapan pasangan kiri dan kanan. Sol bertumpu pada masing-masing tingkat. Ada jarak sekitar 6,5 cm dari sepatu tertinggi ke bawah daun jendela bergerak dan sekitar 57 cm dari tepi rak ke sisi pintu. |
| Freezer | Lulus | Uji geometri pada 301 posisi tutup. Jarak minimum ke lis dinding sekitar 3,2 cm. Buka, tutup, dan reset lewat kontrol. |
| Dispenser | Lulus | Keran, gelas dan aliran air sejajar. Pilih gelas, isi, hentikan, lanjut sampai 100%, reset, dan hentikan audio saat berpindah lokasi. |
| Jendela | Lulus | Buka, tutup, balik arah di tengah animasi dan uji batas tabrakan. Frame serta kaca tetap berasal dari model jendela semula. |
| PC | Lulus | Chromium 1024 × 614. Fullscreen, menu lokasi, tombol freezer, isi gelas, jendela dan remote, tanpa error JavaScript atau respons HTTP gagal selama pengujian. |
| Layar sentuh | Lulus di emulasi | 924 × 432. Joystick dan rotasi kamera dua jari bekerja bersamaan, lalu berhenti saat dilepas. Freezer dan jendela masing-masing menjalani 10 siklus buka dan tutup. Area tombol pintu dan jendela terpisah. |
| WebGL tanpa ekstensi | Lulus di emulasi | Dengan `ANGLE_instanced_arrays` dan `OES_element_index_uint` dinonaktifkan, tampilan PC, kursi, jam, rak, jendela, remote, freezer dan dispenser tetap berfungsi. Jendela berhenti saat area ayunnya terhalang lalu melanjutkan saat kosong. Uji 50 pengulangan isi dan reset dispenser serta mute dan pergantian tab berhasil. |
| Workshop | Lulus | Masuk, posisi kamera duduk sejajar dengan kursi, kontrol objek, misi, audio, reset dan berdiri. |
| Printer, koleksi dan robot | Lulus | Kingroon dan Creality, tiga model termasuk ganci kustom, jeda, lanjut, batal, mengambil dan memajang hasil. Sembilan slot terisi dan delapan tersimpan setelah satu item dihapus dan halaman dimuat ulang. Kedua robot mencapai akhir jalur. |
| AC dan tampilan | Lulus | Layar remote kosong saat mati, muncul saat aktif, berubah saat suhu diubah dan kosong lagi setelah disimpan serta diambil ulang saat mati. Peralihan HD ke Ringan diuji. |
| Distribusi | Lulus | Integritas ZIP dan isi ketujuh file dibandingkan dengan salinan individual. Penerapan berurutan V22 → V23 → V23.1 menghasilkan isi yang sama dengan folder uji. |

## Kendala yang diperiksa ulang

- Satu skrip uji sentuh awal memuat `lab.js` V23 bersama modul V23.1. Kombinasi itu gagal saat inisialisasi daftar meja. Uji ulang dengan keempat pengganti dari versi yang sama lulus. Parameter versi diperbarui di HTML untuk ketiga skrip.
- Titik uji lama di depan rak kini berada dalam batas rak yang lebih dalam. Pengujian diulang dengan memisahkan batas rak dan jalur buka jendela.
- Pada uji duduk awal, kamera sempat berada di luar jangkauan tombol setelah pengambilan gambar. Tangkapan lain melewati batas waktu render perangkat lunak, dan percobaan mempercepat transisi dengan tiga frame terlalu singkat. Uji ulang dari menu Meja Servis menggunakan 15 langkah animasi mengonfirmasi posisi duduk dan menghasilkan tangkapan layar.

## Belum diuji

Android fisik, GPU ponsel, browser lain, sesi panjang, konsumsi RAM, angka FPS dan jumlah panggilan gambar belum diukur. Cek visual hanya untuk sudut yang diambil. Suara diuji lewat status Web Audio. Kenyaringan pada speaker HP, kedipan pada semua perangkat dan kondisi di GitHub Pages setelah pemasangan masih perlu diperiksa. Tidak ada push atau publikasi.


