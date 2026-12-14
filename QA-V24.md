# Hasil pengujian V24 Recovery

**Keputusan** — Siap untuk uji pengguna. Belum ditetapkan sebagai versi stabil. Pengujian kandidat memakai server lokal dan jalur `/Lab-TAVKARNAS/`. Tidak ada push, deployment, atau perubahan pada situs publik.

## Diagnosis layar pemuatan V25

Pemeriksaan dilakukan pada 14 Desember 2026. Acuan V23.1 adalah `0cd2ef20cb3e1353f967797de0aab4293545599c`. Saat diperiksa, main berada di `f41fe8f29d3005442252e9e7a8db0405c3ac40e9`. HTML dari situs publik sama persis dengan HTML di main tersebut.

- Dalam sesi Chromium bersih di desktop dan emulasi Android landscape, V25 publik bisa masuk ke lab. Masing-masing mencatat 69 respons HTTP 200. Tidak teramati kesalahan JavaScript, berkas yang berbeda dari salinan main, atau konteks WebGL yang hilang. WebGL 1 melaporkan ukuran tekstur maksimum 8192 dan kode kesalahan 0.
- Pada salinan lokal V25, simulasi 404 untuk `js/lab.js` membuat halaman tetap di langkah awal tanpa tombol pemulihan. Tanpa `js/experience.js`, konsol mencatat TypeError saat mengakses `progress` lalu `fail`. Penanganan kegagalan bergantung pada modul yang juga bisa gagal dimuat.
- Ketika unduhan `creality-animation.bin` sengaja ditahan, penantian V25 tidak memiliki batas waktu. Saat `kingroon-animation.bin` hilang, V25 menyebut nama JSON sehingga berkas yang harus diperiksa sulit dikenali. Kegagalan GLB hanya memberikan pesan umum.
- Riwayat menunjukkan `index.html` berubah di `55f71c9`, CSS di `9c93456`, dan JS di `f41fe8f`. Jarak pembaruan HTML ke JS sekitar 81 detik. Perbedaan versi akibat cache atau unggahan bertahap mungkin berperan. Tidak ada bukti bahwa GitHub Pages sempat menyajikan salinan campuran ke HP pengguna.

**Kesimpulan** — Kelemahan penanganan kegagalan saat memuat dapat direproduksi. Pemicu persis pada perangkat pengguna belum dapat ditentukan tanpa log dari perangkat itu.

## Metode

- Chromium 156 headless di Linux dan Playwright, rendering perangkat lunak SwiftShader. Uji utama menggunakan mouse pada 1190 × 680 dan profil sentuh Android Pixel 5 mendatar pada 851 × 393, DPR 1. TAV OS dijalankan dari halaman lab. Semua pengujian utama menggunakan waktu normal.
- Pengujian tambahan memakai ukuran 844 × 390, 720 × 360, 980 × 604 dan 998 × 566. Sebagian pengujian regresi mengendalikan langkah waktu dan membaca status internal untuk memeriksa animasi dan piksel. Instrumen pengujian tidak disertakan di patch.
- Kode situs yang diuji berjalan tanpa permintaan HTTP gagal, kesalahan konsol atau pengecualian JavaScript pada dua alur utama. WebGL mengembalikan kode 0 di akhir keduanya. Kesalahan pada pengujian gangguan sengaja dibuat terpisah.

## Tujuh komputer dan sepuluh aplikasi

Di kedua profil, **PC 01, 02, 03, 04, 05, 06 dan Guru** dibuka satu per satu melalui Pindah lokasi dan Duduk. Setiap desktop menampilkan sepuluh ikon dan menghasilkan 42 dari 6 × 7. Tombol Berdiri mengembalikan kendali ke lab. Uji pergantian meja juga memeriksa bahwa catatan yang sedang terbuka tetap ada saat kembali ke meja tersebut.

| Aplikasi | Tindakan dan hasil di desktop dan emulasi Android |
|---|---|
| Calculator | Lulus pada ketujuh komputer. |
| Arduino IDE | Verifikasi, mulai simulasi, cek perubahan status, lalu berhenti. Lulus. |
| Circuit Studio | Jalankan dan hentikan simulasi. Kontrol siap digunakan kembali. Lulus. |
| Robot Studio | Waktu pada simulasi 2D bertambah, jeda dan reset kembali siap. Lulus. |
| File Explorer | Buat folder dan periksa entri baru. Lulus. |
| Notepad | Simpan memo, tutup dan buka kembali. Isinya sama. Lulus. |
| Browser | Cari materi robot di katalog lokal dan kembali. Lulus. |
| Settings | Ubah tampilan terang dan gelap. Lulus. |
| Presentation Center | PC guru menerima CONNECTED lalu RESTORED. PC siswa hanya PRATINJAU. Lulus. |
| TAV Slicer | PC 03 mengirim logo ke Creality dan ganci KARNAS ke Kingroon. Jeda dan lanjutkan kedua pekerjaan, buka PC 04, tunggu keduanya selesai lalu ambil ganci di lab. Lulus. |

Cakupan di atas memeriksa fungsi utama setiap aplikasi. Aplikasi selain kalkulator diuji pada meja yang relevan. Seluruh kombinasi menu, aplikasi dan meja belum diuji satu per satu.

## Integrasi dan regresi V23.1

- **TV lulus.** Pembacaan piksel tekstur WebGL 4096 × 2048 menunjukkan 262.135 piksel berubah di area TV saat slide uji dikirim. Nol piksel berubah di luar TV. Setelah reset, nol piksel berbeda di seluruh tekstur, termasuk area papan nama.
- **Printer dan rak lulus.** Demo kedua printer selesai. Uji antrean asli meliputi 3 model, validasi nama dan font, jeda, lanjut, batal, pengambilan hasil, sembilan slot rak, pemindahan, penghapusan satu hasil dan pemulihan delapan hasil setelah memuat ulang.
- **Robot lulus.** Simulasi sentuhan pada masing-masing ICHIBOT memulai demo. Keduanya berhenti di segmen terakhir lintasan. Logika gerak V23.1 dipertahankan. Modul pengendali 3D V25 tidak diaktifkan.
- **Ruang dan kontrol lulus pada skenario uji.** Pemeriksaan mencakup 28 permintaan GLB yang berhasil, gerak dan batas tabrakan, pintu, remote dan LCD AC, freezer, dispenser, jendela, mode layar penuh, HD dan Ringan serta interaksi, misi, mute dan reset meja servis.
- **Temuan yang sudah diperbaiki.** Dalam uji awal, tombol Duduk di PC 01 tertutup tombol Cetak 3D. Pesan Slicer dan konfirmasi TV juga sempat gagal karena origin pada iframe aplikasi. Posisi tombol serta pemeriksaan sumber pesan diperbaiki. Kedua profil lulus pada pengujian ulang.

## Uji kegagalan dan pemulihan

**12 dari 12 skenario lulus** dengan pesan di layar dan tombol Muat ulang. Gangguan yang disimulasikan mencakup dua skrip hilang, satu CSS hilang, sintaks JS salah, animasi biner hilang, GLB meja dan PCB hilang, tekstur lab dan Kingroon hilang, WebGL tidak tersedia, peristiwa kehilangan konteks WebGL, serta unduhan biner macet. Pengujian awal untuk waktu tunggu memperpendek penghitung waktu.

Pada uji terpisah tanpa percepatan waktu, permintaan `creality-animation.bin` yang sengaja ditahan memunculkan pesan batas unduhan 55 detik. Skrip `js/lab.js` yang sengaja ditahan memicu peringatan tidak ada kemajuan selama 60 detik. Kedua halaman menyediakan tombol **Muat ulang**.

Sesudah koneksi disimulasikan pulih, tombol **Muat ulang** berhasil masuk ke lab. Simulasi 404 terpisah untuk Desktop Engine menghasilkan pilihan **Coba lagi**. Setelah pulih, PC 01 menampilkan sepuluh aplikasi dan pemain bisa berdiri kembali.

## Integritas dan batasan

- Pemeriksaan sintaks Node.js mencakup 23 JS eksternal dan 13 skrip tertanam, termasuk aplikasi. Semua 29 jalur CSS dan JS di halaman utama ditemukan tanpa duplikasi. Daftar aplikasi cocok dengan Desktop Engine sumber, delapan aplikasi tidak diubah.
- Semua 50 berkas di `assets/` dicocokkan dengan SHA-256. Aset V23.1, main dan kandidat identik. Dari 86 file V23.1, 81 tetap identik. Patch berisi delapan file situs lengkap dan tiga dokumen. Tidak ada aset lama, alat pengujian, atau modul khusus V25 di patch.
- Pemeriksaan paket meliputi CRC, isi per berkas dan pemasangan di dua salinan bersih dari Git. Cadangan terpisah berisi seluruh 16 perbedaan main terhadap V23.1. Jika diterapkan di atas V23.1 bersih, isinya mengembalikan semua 100 file main pembanding.
- **Uji pemasangan di atas main lulus.** Sesudah ekstraksi di atas salinan f41fe8f, Chromium dengan kontrol sentuh membuka V24, masuk ke PC 01, menampilkan sepuluh aplikasi dan kembali ke lab. Tidak ada permintaan ke modul tambahan V25 meski berkas lama masih ada.
- **Belum diuji** pada HP fisik, GPU asli perangkat, kondisi jaringan pengguna, browser lain, kualitas suara melalui speaker, suhu dan FPS sesi panjang atau publikasi V24 di Pages. Emulasi tidak mengukur kemampuan perangkat asli. Uji HP sesuai [panduan](UPDATE-GUIDE-V24.md) masih diperlukan.
