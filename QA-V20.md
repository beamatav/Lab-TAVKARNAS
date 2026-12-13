# Laporan pengujian LAB TAV KARNAS V20

Pengujian memakai Chromium headless dengan WebGL SwiftShader, Playwright, Node.js dan pemeriksaan isi arsip. Layar sentuh diuji melalui emulasi. Pengujian tidak mencakup perangkat Android fisik.

## Hasil

| Area | Hasil | Metode |
| --- | --- | --- |
| Sumber V19 | Lulus | SHA-256 V19 sama dengan cadangan awal. Perbandingan byte memeriksa seluruh 31 file aset termasuk 24 GLB. |
| Pemuatan model | Lulus | Delapan GLB servis, 300 node, model ruangan dan sumber animasi termuat. Creality dan Kingroon tetap menggunakan data animasi runtime V19. |
| JavaScript dan shader | Lulus | node --check untuk semua modul. Shader dikompilasi di WebGL. Tidak ditemukan galat konsol pada alur uji terakhir yang selesai. |
| Posisi, material dan kamera | Lulus pada tampilan yang diperiksa | Pemeriksaan visual dari depan, atas, close-up dan inspeksi. Panel QUICK, lengan pinset, stiker tempat sampah, PCB, alas dan terminal terlihat. Sinar uji ke pusat delapan aset memilih model yang sesuai. |
| Kabel dan steker | Lulus pada sampel | Pemeriksaan verteks jalur kabel utama terhadap lantai, dinding dan batas kedua meja. Sampel 22 pose steker dan kabel alat terhadap meja dan casing terminal. Steker menyentuh meja saat lepas dan soket saat terpasang. |
| Daya dan alat | Lulus | DISCONNECTED, CONNECTED, STANDBY dan ACTIVE. Uji pengambilan, batas satu objek, pengembalian, gerak gagang, selang, tombol, kenop, indikator, pinset dan gulungan. |
| Permainan | Lulus | Respons terhadap pasangan salah dan benar, keempat slot PCB, gerak pinset, tutup, token jatuh, progres 5/5 dan reset. |
| Reset | Lulus | Reset berulang di browser. Uji terpisah dengan 100 siklus transformasi di Node menggunakan data model asli dan konteks grafis tiruan membandingkan pose node, deformasi kabel dan status dengan kondisi awal. |
| Sentuhan | Lulus dalam emulasi | Landscape 640 × 360 dan 824 × 412, tombol masuk fullscreen, pilih objek, pinch, peralihan kamera, token, keluar dan pemulihan joystick. |
| PC | Lulus di Chromium | Mouse, klik perangkat, drag, roda zoom, Esc, kontrol eksplorasi dan pergantian lokasi. |
| Audio | Lulus sebagian | Konteks Web Audio aktif setelah interaksi. Pemicu suara dan mute diuji secara programatis. Kualitas suara aktual pada speaker belum dinilai. |
| Regresi | Lulus pada alur yang diuji | Batas tabrakan, 12 posisi kunjungan, pintu, remote dan kisi AC, pergantian kualitas, kedua demo printer dan kedua robot sampai FINISH. Pemeriksaan mencakup tangkapan layar TV, papan nama, jam dan ventilasi. Uji animasi menggunakan waktu yang dikendalikan untuk memeriksa awal, transisi dan akhir. |
| Paket statis | Lulus lokal | Unduhan HTTP dibandingkan dengan ZIP di server. Ekstraksi dan pemuatan dari jalur /Lab-TAVKARNAS/ diperiksa tanpa build eksternal. |

## Temuan yang diperbaiki

- Kesalahan kompilasi shader pada percobaan awal, penempatan steker yang tidak mengikuti soket dan sorotan yang menutupi material saat inspeksi.
- Posisi label slot pada layar kecil dan jarak kabel utama ke lantai.
- Tombol kembali dan reset diuji saat berpindah antara inspeksi, permainan dan eksplorasi.

## Batas verifikasi

Tidak ada pengukuran FPS, RAM atau suhu HP fisik. Kecepatan render SwiftShader tidak mewakili GPU Android. Pada sudut yang diperiksa tidak terlihat tekstur bertukar atau permukaan berkedip terus-menerus. Pengujian ini tidak menjamin semua sudut kamera, perangkat dan sesi panjang bebas clipping, flicker atau masalah memori. Perangkat lama di ruangan dipertahankan melalui perbandingan aset dan uji regresi terarah. Tidak setiap detail kecil diperiksa secara manual. GitHub Pages publik belum diubah atau diterbitkan.
