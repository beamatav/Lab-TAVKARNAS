# QA V21 — Immersive Electronics Workshop Simulator

**Dasar** [V20 STABLE, main di 6fcb236420de8eaa3f7a989f0946411f6f0a4ad2](https://github.com/beamatav/Lab-TAVKARNAS/tree/6fcb236420de8eaa3f7a989f0946411f6f0a4ad2)

**Kesimpulan** Alur permainan dan regresi yang diuji lulus di Chromium Linux. Ketujuh tantangan dapat diselesaikan. Uji kinerja dengan renderer perangkat lunak menghasilkan FPS rendah. Kelancaran di Android dan PC dengan GPU fisik masih perlu divalidasi. V21 belum dipublikasikan.

## Lingkungan dan metode

- Repo diperiksa dengan Git. Commit main diverifikasi kembali saat penyerahan. Konfigurasi Pages yang terbaca adalah main, root, status built. HTML situs live cocok dengan V20 saat pemeriksaan dasar.
- Server HTTP lokal, Chromium 156 headless, WebGL melalui ANGLE dan SwiftShader di CPU. Playwright mengirim input mouse, keyboard serta simulasi sentuhan multijari. Pengujian ini tidak memakai HP Android fisik.
- Untuk uji alur, skrip tes mengakses status internal dan melangkahkan waktu animasi secara terkontrol di browser. Sebagian tes mengaktifkan aksi langsung termasuk pemeriksaan syarat menang. Tes input juga menggunakan koordinat tampilan dan peristiwa pointer. Pengukuran kecepatan memakai halaman biasa dengan animasi berjalan alami. Tidak ada kode uji yang dikirim dalam patch.
- Pemeriksaan tambahan di Node memakai data GLB asli dengan pengganti antarmuka GPU untuk menghitung posisi model dan menguji reset berulang.

## Hasil pemeriksaan

| Area | Hasil | Bukti dan cakupan |
| --- | --- | --- |
| Integritas sumber | Lulus | Seluruh 14 skrip lolos node --check. Git diff --check bersih. Seluruh 16 referensi lokal HTML unik dan file tujuan tersedia. |
| Aset | Lulus | 31 file aset di luar placeholder identik byte demi byte dengan V20. Diperiksa header dan panjang 24 GLB, batas bufferView, referensi material dan tekstur PBR serta JSON runtime. |
| Pemuatan | Lulus | 22 GLB diminta saat pengujian browser. Dua GLB lama printer dan frost.png juga diperiksa langsung melalui HTTP. Printer memakai animasi JSON dan BIN V20. Tidak ada kegagalan HTTP, error konsol atau exception JavaScript pada rangkaian uji akhir. |
| Navigasi dan kamera | Lulus pada skenario uji | Duduk, menoleh, memusatkan pandangan, zoom, fokus, makro, inspeksi dan berdiri. Gerak berjalan terkunci ketika duduk. Posisi serta arah pandang kembali setelah berdiri. Uji kontrol tablet dan desktop mencakup gestur cubit, seret, roda mouse, ESC dan pemulihan kontrol eksplorasi. |
| Daya, QUICK dan 936 | Lulus | OFFLINE → STANDBY → READY → ACTIVE, gerak sakelar, indikator, pembatasan aksi tanpa daya dan satu alat per giliran. QUICK membuka target, 936 menyelesaikan titik dan mengurangi stok. Efek partikel dipicu setelah sukses. Undo memulihkan status dan stok. |
| PCB dan alas | Lulus pada sampel | Pinset membawa komponen asli. Diuji penempatan, slot terisi ditolak, pemindahan kembali ke PCB, putaran PCB, penyimpanan alat, isi ulang stok ke 8 serta undo. Tersedia 64 posisi virtual. Tidak semua kombinasi posisi dan rotasi diuji. |
| Tempat sampah | Lulus | Gerak pivot tutup, pembuangan token, status berhasil dan pemulihan lewat reset. |
| Mode permainan | Lulus | Bebas tanpa waktu dan 7 dari 7 tantangan mencapai kondisi menang. Diuji pasangan salah dan benar, penggantian, tiga titik, empat inspeksi, tiga slot, dua bidikan presisi dan organisasi meja. Ulangi tantangan dan kembali ke mode bebas berfungsi. |
| Geometri alat dan kabel | Lulus pada sampel | 57 pose per alat untuk PCB, pinset, gulungan, 936 dan QUICK. Dari 285 sampel, posisi minimum tidak turun di bawah permukaan meja. Selisih titik ujung kabel terhadap gagang kurang dari 0,01 mm pada sampel 936 dan QUICK. |
| Reset | Lulus | 100 siklus pengujian transformasi model memulihkan matriks dan parameter kabel awal. 20 reset berulang di browser berakhir pada SEATED dengan satu HUD. Diperiksa stok, efek, posisi, tutup dan status daya. |
| Efek dan suara | Lulus secara fungsional | LOW, MEDIUM dan HIGH menghasilkan 3, 9 dan 17 partikel per pemicu. Batas 40 partikel dipatuhi dan jumlah kembali ke nol. AudioContext berjalan dan mute dapat diubah. Efek suara menggunakan Web Audio dengan panning stereo jika tersedia. Kualitas dengar dan arah suara belum dinilai secara langsung. |
| HUD dan masukan | Lulus pada emulasi | Layar sentuh 854 × 393 dan desktop 1280 × 720. Pemilihan lewat model, gerakan alat, aksi, pemilihan slot, undo dan menu tantangan berjalan. Fullscreen terdeteksi di Chromium. Lebar 640, 740, 932, 1024 dan 1280 piksel tidak menimbulkan luapan horizontal pada HUD yang diuji. |
| Regresi V20 | Lulus pada sampel | Navigasi dan titik bebas, penghalang meja dan tempat sampah, pintu buka dan tutup, arah remote AC, daya dan kontrol naik turun. Kingroon mencapai frame 600, Creality frame 288 dan kedua robot mencapai akhir lintasan. Peralihan HD dan ringan bekerja. Status tekstur ruangan diperiksa setelah rendering meja. |
| Visual | Sebagian | Tinjauan tangkapan layar meja, HUD, terminal, makro, alat, PCB dan menu. Berkas asli TV, papan nama, jam serta perabot tetap dipertahankan. Tidak ada pembandingan piksel menyeluruh untuk setiap aset dan sudut pandang. |
| Distribusi | Lulus | 5 file baru dan 11 pengganti, tanpa penghapusan. CRC ZIP dan kesamaan byte dengan file individual diperiksa. Penerapan patch ke salinan bersih V20 dibandingkan dengan pohon file yang diuji. Tidak ada aset lama atau workflow baru di paket. |

## Kinerja dan keterbatasan

**Belum lancar pada renderer CPU.** Pengukuran singkat requestAnimationFrame di 820 × 390, rasio piksel 1, HD, dengan emulasi sentuh menghasilkan angka berikut.

| Kondisi | Sampel | FPS |
| --- | ---: | ---: |
| Duduk tanpa gerakan | 9 frame | 1,19 |
| Mengambil pinset dan transisi | 12 frame | 1,24 |
| Makro PCB setelah transisi | 12 frame | 1,47 |

Penggambaran ruangan di luar pandangan dilewati saat meja menutupi seluruh bingkai makro. Heap JavaScript yang dilaporkan browser sekitar 51,38 MB sebelum 20 reset dan 51,38 MB setelah kembali duduk. Pengukuran singkat ini tidak mencakup memori GPU atau kestabilan jangka panjang. FPS di SwiftShader tidak dapat dipakai untuk memprediksi FPS di HP atau PC dengan akselerasi grafis.

**Diperbaiki dan diuji ulang** — pemulihan transformasi PCB dan gulungan, status presisi yang terbawa saat berganti alat serta lapisan menu yang menghalangi kontrol.

**Belum diuji** — Android fisik kelas menengah, orientasi dan fullscreen bawaan berbagai merek HP, GPU PC, browser lain, performa sesi panjang, kualitas suara pada speaker atau headphone, dan V21 setelah terbit di GitHub Pages. Pemeriksaan sampel tidak menjamin seluruh sudut bebas clipping, flicker, tumpang tindih alat atau kilau tekstur. Efek energi memakai lapisan transparan. Kontak alat menggunakan batas geometris sederhana. Seluruh aksi workshop bersifat fiktif.

## Verifikasi perangkat setelah upload

1. Buka situs di Chrome Android landscape dan PC. Masuk lewat Meja Servis, periksa tombol duduk dan fullscreen, lalu uji zoom dengan dua jari dan roda mouse.
2. Coba mode bebas, satu tantangan, putar PCB, tempatkan komponen, batalkan, ubah kualitas efek dan suara, lalu reset dan berdiri. Pastikan kamera eksplorasi, joystick dan WASD kembali berfungsi.
3. Periksa kelancaran selama sedikitnya 10 menit dengan efek MEDIUM dan LOW. Catat perangkat, versi browser, FPS, kenaikan memori dan suhu perangkat jika tersedia.
4. Periksa TV, papan nama, jam, ventilasi, rak sepatu, komputer ASUS, keyboard, mouse, meja guru dan terminal meja lain dari dekat. Jalankan pintu, remote, kedua printer dan kedua robot. Jika ada masalah, ikuti [panduan pemulihan V20](UPDATE-GUIDE-V21.md).
