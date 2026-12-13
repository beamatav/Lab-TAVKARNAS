# QA V22 — Advanced 3D Printing Simulator

**Dasar** [V21 STABLE, 00e01a9bb884d7f4c1cd3d4938ffb8dffb96a224](https://github.com/beamatav/Lab-TAVKARNAS/tree/00e01a9bb884d7f4c1cd3d4938ffb8dffb96a224).

**Hasil** Keempat GLB V22, termasuk rak asli, sudah terintegrasi pada salinan lokal. Kedua printer, katalog dan sembilan slot diuji di Chromium. Pengujian di HP Android dan GPU PC fisik masih diperlukan. Versi ini belum dipublikasikan.

## Inventaris dan pengukuran

Nama lampiran sama dengan nama yang dipakai di assets/models/printing/. Keempat berkas cocok byte demi byte dengan sumber. Ketiga benda cetak memiliki muka +Y dan batas bawah Y = 0. Rak memiliki muka +Z dan sumbu atas +Y. Dimensi dibulatkan dalam urutan X × Z × Y pada skala sedang.

| Model | Ukuran mm | Node | Material | Gambar internal | Segitiga |
| --- | --- | ---: | ---: | ---: | ---: |
| Logo_TAV_Print_V1.glb | 100 × 127,31 × 5,5 | 13 | 4 | 8 | 12.708 |
| Logo_KARNAS_Print_V1.glb | 100 × 122,31 × 6 | 29 | 7 | 14 | 15.976 |
| Ganci_Nama_Custom_V1.glb | 70 × 25 × 3 | 7 | 1 | 2 | 2.304 |
| Rak_Hasil_3D_TAV_V1.glb | 700 × 200 × 650 | 24 | 3 | 3 | 4.684 |

- Rak memiliki tujuh mesh, 7.456 verteks dan tiga material. Peta warna serta normal kayu 2048 × 2048 dan normal logam 1024 × 1024 tetap dalam GLB. SHA-256 GLB rak adalah `d4e73e6e4e4da269a716f24899a5697e1094ae53475049130b697e71b0b1e07b`.
- Ganci memiliki Text_Anchor di X = 5 mm, Y = 3 mm dan Keyring_Point di X = −27,5 mm. Area teks dibatasi otomatis. Ketebalan total dengan huruf 4,5 mm pada skala sedang.
- Creality memiliki DT_X_Head dan DT_Y_Bed. Kingroon memiliki KP3S_X_Toolhead dan KP3S_Y_Bed. Situs V21 memakai data animasi JSON dan BIN. Tracking posisi memakai matriks grup 1 Creality dan part 51 Kingroon dari runtime tersebut, dengan datum permukaan lokal Y masing-masing 0,0912 dan 0,0953 m. Jarak tambahan 0,12 mm mencegah konflik kedalaman.
- Pemeriksaan main dan HTML live menunjukkan V21 yang sama. GitHub Pages memakai cabang main dari root. Tidak ada perubahan remote.

## Metode

Chromium 156 di Linux headless, WebGL ANGLE dengan SwiftShader pada CPU. Playwright menjalankan browser dengan mouse dan emulasi layar sentuh landscape. Inspeksi visual menggunakan tangkapan layar. Tes otomatis untuk progres, benturan, kondisi permainan dan regresi juga membaca state internal serta melangkahkan waktu secara terkendali. Uji input PC serta sentuh pada halaman asli berjalan dengan jam browser. Skrip tes tidak masuk ke patch. Laporan ini menggabungkan hasil V22 awal pada fitur yang tidak berubah dengan pemeriksaan ulang pascapemasangan rak. Tes khusus kasus data rusak, siklus buffer, gangguan model cetak, audio dan sebagian pemeriksaan visual ruang berasal dari V22 awal.

## Hasil

| Lingkup | Status | Bukti dan batas |
| --- | --- | --- |
| Jalur dan kode | PASS | 20 skrip lulus node --check. Seluruh 23 referensi lokal HTML tersedia. Git diff --check bersih. 31 aset V21 identik dengan commit dasar. Header, panjang, rentang buffer, material serta gambar empat GLB baru diperiksa. |
| Meja siswa | PASS | Enam entri menghasilkan masing-masing satu set meja, monitor, periferal, dua organizer dan terminal. Posisi Z = 2,60 di kedua sisi telah dikosongkan. Uji gerak di dua lokasi lama berhasil. Semua titik navigasi dasar lolos pemeriksaan posisi. |
| Lemari piala | PASS | Pusat Z bergeser dari 3,98 ke 2,13 m. Titik lama bebas dan titik baru bertabrakan. Kaca, poster dan isi tampak pada tangkapan layar. |
| Meja guru | PASS | Dimensi dan koordinat tetap. Tinjauan visual memperlihatkan serat kayu dan barang meja, termasuk layar, kamera, mug dan remote. Warna dan serat adalah pendekatan dari tangkapan layar. |
| Rak gantung asli | PASS | Wall_Anchor pada X −3,953 m, Y 1,635 m, Z −4,367 m. Rangka menghadap +X dengan jarak 2 mm ke dinding. Batas rak X −3,953 sampai −3,753 m, Y 1,310 sampai 1,960 m dan Z −4,717 sampai −4,017 m. Jarak terhadap meja PC terdekat 147 mm pada sumbu Z dan papan informasi 493 mm pada X. Titik kunjungan dapat diakses, batas depan rak menolak gerak masuk. |
| Slot asli | PASS | Interaction_Point dipakai untuk kedekatan. Ketiga bidang atas cocok dengan sembilan titik GLB. Tinggi papan 1,960 m, 1,646 m dan 1,332 m. Jarak antarkolom 220 mm. Sisa celah 108 mm antara dua logo terbesar. Jarak dari permukaan 0,12 mm dan kaki logo setinggi 3 mm. Uji geometri 3 GLB cetak × 3 ukuran × 9 slot memeriksa 81 kombinasi terhadap batas papan, slot dan tingkat di atasnya. |
| Katalog dan warna | PASS | Hanya 3 pilihan. Kedua logo default menggunakan material asli. Warna custom per hasil diuji tanpa mengubah sumber bersama. |
| Ganci | PASS | Nama satu karakter dan MUHAMADBRAMA sepanjang 12 karakter diterima. Kosong, markup dan karakter di luar daftar ditolak. BRAMA dan GITA memiliki relief independen. Diuji Bold, Rounded, Gaming dan Pixel. Data 148 glif lulus uji indeks. |
| Pencetakan | PASS | Tiga model × dua printer melalui uji 0, 50 dan 100 persen dengan jam uji. Tangkapan layar memperlihatkan permukaan bertahap, ganci sebelum serta sesudah teks, logo di bed dan tampilan lebar. Jeda menghentikan progres, frame dan suara printer terpilih. Lanjut, batal dan pencegahan start ganda lulus. |
| Dua job | PASS | Satu job tetap dijeda saat printer kedua berjalan. Setelah dilanjutkan, keduanya berjalan. Pembatalan satu job membebaskan bed terkait. Progres bertahan saat pindah lokasi. Pengambilan sebelum selesai ditolak. |
| Koleksi rak | PASS | Cek sembilan ID unik, slot penuh, ambil dan pasang ulang di semua slot, larangan menimpa, pindah slot, inspeksi, batas satu bawaan, hapus satu dan konfirmasi reset. Interaksi remote dan servis diblokir saat membawa cetakan. |
| Persistensi | PASS | Delapan benda tersisa setelah satu dihapus, termasuk nama BRAMA di slot 5, dipulihkan setelah reload. Job sesi lama kembali kosong. JSON rusak, ID duplikat, data nama tidak sah dan slot di luar rentang ditangani. Konfigurasi sembilan benda dari skema V22 awal juga diuji dengan nomor lama. |
| Kontrol | PASS pada emulasi | Masukan tap, seret, cubit multijari, mouse, scroll, zoom, ESC, fullscreen, tombol kontekstual dan kembali ke Service Station di Chromium. Tinjauan layar antara lain 844 × 390 dan 1280 × 720. Posisi label slot dan jarak logo dari penggeser telah dirapikan. |
| Kamera koleksi | PASS | Pemeriksaan batas layar dan tangkapan layar di 640 × 320, 844 × 390, 914 × 406, 1120 × 630 dan 1280 × 720. Sembilan nomor masuk area tampilan. Setelah koreksi sudut kamera, ganci tingkat atas tampak di atas tepi depan. Notifikasi selesai berada di bilah atas. Pada layar pendek, gulir panel samping untuk aksi di bawah. |
| Audio | PASS terbatas | AudioContext, penghentian suara saat jeda atau menjauh dan pemakaian bus efek V21 terverifikasi. Kualitas dengar perangkat fisik belum dinilai. |
| Gangguan muat | PASS | Pada V22 awal, satu respons HTTP 503 untuk model cetak sengaja disuntikkan. UI menampilkan status gagal, tidak membuat job dan berhasil memuat ulang model lewat Coba lagi. Browser mencatat 503 yang disengaja tersebut. Tidak ditemukan exception, error WebGL atau HTTP gagal dalam skenario normal. |
| Kegagalan GLB rak | PASS setelah perbaikan | Simulasi HTTP 503 khusus GLB rak menemukan kesalahan saat mengganti label menu lokasi. Pencarian elemen diperbaiki. Pada uji ulang, UI menampilkan Pajangan PC pojok, akses koleksi dan servis tetap berjalan serta tidak ada tabrakan tak terlihat. Hanya respons 503 yang sengaja diberikan dan pesan peringatan terkait tercatat. |
| Resource | PASS terbatas | 80 siklus pembuatan dan pelepasan relief menghasilkan 160 buffer dibuat dan 160 dihapus. Geometri model tetap dipakai bersama. Ini belum membuktikan bebas kebocoran jangka panjang. |
| Regresi V21 | PASS pada sampel | Alur duduk, kontrol, daya, PCB, QUICK, 936, pinset, gulungan, efek, tempat sampah, tujuh tantangan lama, reset dan berdiri. Pintu, arah dan tombol remote, dua robot hingga finish, demo Kingroon hingga frame 600, Creality hingga frame 288 serta HD dan Ringan diuji. Tampilan TV dan papan informasi ditinjau pada tangkapan layar. |
| Patch | PASS | Kedua arsip diuji CRC, daftar file dan isi biner. V21 bersih dengan patch lengkap dibandingkan dengan V21 ditambah patch awal dan patch rak. Hasil kedua pemasangan identik untuk seluruh 76 berkas. Tidak ada aset V21 lama, .nojekyll atau workflow dalam arsip. |
| Perangkat fisik dan publikasi | NOT TESTED | Android kelas menengah, GPU PC, speaker, browser lain, V22 live serta pengujian jangka panjang belum tersedia. Papan nama, rak sepatu, jam dan ventilasi dipertahankan lewat pemeriksaan aset dan perubahan kode. Belum ada pembandingan visual menyeluruh setiap sudut atau jaminan bebas flicker dan clipping. |

## Pengujian ulang setelah pemasangan rak

- Pada uji pertama efek QUICK, pemeriksaan jumlah partikel berlangsung terlambat dan gagal. Masa hidup partikel memang acak. Pengujian diulang sekitar 0,7 detik setelah titik periksa sebelumnya, ketika efek seharusnya masih terlihat. Status komponen dan keberadaan partikel keduanya lulus. Tidak ada perubahan kode workshop terkait efek tersebut.
- Dua pencetakan virtual, pembatalan, pemuatan ulang dan uji regresi memakai jam terkontrol. Pemeriksaan slot juga dilakukan lewat antarmuka tanpa mengubah skrip halaman. Data uji dengan sembilan cetakan dimasukkan ke penyimpanan lokal profil uji. ID ganci BRAMA dari posisi 3 tetap sama ketika dipindahkan ke posisi 9. Menolak konfirmasi reset mempertahankan isi dan menyetujuinya mengosongkan rak. Data uji tidak ikut dalam patch.
- Halaman dari arsip yang diekstrak diuji di jalur lokal `/Lab-TAVKARNAS/` dengan nama folder dan huruf besar kecil persis seperti GitHub Pages. Di layar sentuh emulasi 844 × 390 dan mode desktop 1120 × 630, klik atau ketuk ganci membuka slot 3. Inspeksi, pemindahan, konfirmasi reset, keluar dan kembali ke Service Station lulus tanpa exception atau respons HTTP gagal. Pengujian ini tidak mengubah situs publik.

## FPS dan memori

**FAIL pada renderer perangkat lunak untuk kelancaran interaktif.** Pada V22 awal, sampel singkat 5 frame saat mencetak di Chromium tanpa GPU fisik mencatat 1,49 FPS pada emulasi 820 × 390 dan 0,85 FPS pada 1120 × 630. Heap JavaScript sekitar 55,7 dan 54,5 MB. Beban CPU dibagi dengan pengujian lain. Pada uji terpisah dari hasil ekstraksi patch di 844 × 390, sampel lima frame saat mencetak mencatat 2,92 FPS dengan heap JavaScript 60,9 MB. Angka ini tidak menunjukkan performa Android fisik atau GPU desktop. Memori GPU belum diukur.

Dalam uji rak Android emulasi sebelum optimasi, enam panggilan requestAnimationFrame saat rak penuh hanya mencapai sekitar 0,95 per detik pada SwiftShader. Setelah gambar ulang untuk jam di luar layar dilewati selama tampilan rak, sampel enam panggilan saat kamera diam mencapai 65,5 per detik pada emulasi sentuh dan 67,57 pada desktop, dengan heap JavaScript 53,2 MB dan 55,8 MB. Tampilan diam dapat memakai kembali frame sebelumnya. Angka tersebut hanya mengukur frekuensi panggilan browser, sehingga tidak dapat dijadikan angka FPS rendering saat bergerak.

Sebelum menyebut V22 stabil, uji di HP asli dengan dua printer aktif, coba mode HD dan Ringan, periksa gesture saat keyboard virtual terbuka, dengarkan perubahan volume, serta amati frame dan memori selama sesi panjang. Periksa juga sembilan cetakan di rak saat dua job berjalan. Lihat [panduan upload](UPDATE-GUIDE-V22.md).
