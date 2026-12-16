# Laporan pengujian LAB TAV KARNAS · V28

**Keputusan uji → Playable Preview / RC.** Keluaran ini untuk uji pemilik. Target 60 FPS pada HD dan 30 FPS pada Ringan **gagal pada SwiftShader**. Kecepatan pada perangkat keras sungguhan belum diukur. Versi stabil memerlukan penilaian pemilik pada perangkat sasaran.

## Ruang lingkup dan cara membaca hasil

Semua baris T01–T17 memakai basis V27 `cdf730eb5ab91964695c3f36c825f6769773c004`, cabang `main`, tree `ed0b06a09533027cd7d1d6bdc2014cb343ada153`. Pekerjaan dilakukan pada salinan lokal terpisah, build `V28-28p1`. V27 menjalankan modul lingkungan `27p1`. V28 memakai `28p1` untuk rantai modul yang berubah. Tidak ada push, perubahan Pages, atau publikasi.

- **Peramban untuk semua baris** berupa Chromium headless 156.0.8078.79, Linux x86_64, Playwright, WebGL 1 dan ANGLE Vulkan 1.3 SwiftShader. Lingkungan dibatasi sekitar 4 CPU dan 16 GiB. Android dan GPU fisik berstatus **NOT TESTED**. Sentuhan dihasilkan Chromium termasuk sentuhan dua jari. Mouse dan keyboard juga diuji.
- **Metode** memakai server HTTP lokal dengan akhiran `/Lab-TAVKARNAS/`. V27 dijalankan dari snapshot asli. V28 dijalankan dari pohon yang diberi patch. Ada pengujian melalui antarmuka dan pengujian integrasi langsung terhadap API simulasi. Sebagian sesi menambahkan pengamat melalui Playwright untuk mendapatkan posisi target, status kamera dan penggunaan WebGL. Koordinat sentuhan diproyeksikan dari kamera saat itu. Pengamat, input uji, dan pengatur frame foto tidak ikut dalam aplikasi.
- **Legenda**. PASS berarti hasil sesuai dengan langkah yang disebut. PARSIAL berarti hanya sebagian kondisi dapat dibuktikan. FAIL berarti kriteria terukur gagal. NOT TESTED berarti belum diperiksa. Kode R merujuk ke `CHANGELOG-V28.md`. Nama bukti relatif terhadap `BEFORE-AFTER-HD/` di dalam `LAB-TAV-V28-BEFORE-AFTER-HD.zip`. Berkas `.log` dan sampel performa berada di `logs/`. Foto interaksi di `views/`. Gambar pembanding di `base/` dan `qa/`.
- **Viewport** dalam piksel CSS. Kecuali yang dicatat khusus, uji interaksi memakai 1000 × 560 dalam Ringan. DPR rendah sengaja dipakai untuk mempercepat pengujian masukan dengan perender CPU. Gunakan foto T15 dan pengukuran T16 untuk menilai kualitas dan kinerja.
- **Riwayat**. Tangkapan dan log mencakup sejumlah iterasi V28. Log awal dipertahankan untuk menelusuri perbaikan. Sampel performa diambil setelah pengelompokan laci tertutup. Penyesuaian berikutnya menyentuh area pegangan jendela, teks kode laci dan titik berdiri guru. Paket akhir diperiksa terpisah setelah semua perubahan.

## Matriks penerimaan

### T01 · Pemuatan dan pemulihan · R06, R11

**PASS** · 1280 × 720 HD dan Ringan, 844 × 390 DPR 0,54, 390 × 844 lalu 812 × 375 DPR 1

- **Langkah** — Mulai dari sesi baru, masuk ke lab dan koridor, muat ulang dengan cache, lalu batalkan sekali permintaan modul V27 dan V28 secara bertahap. Ketuk coba lagi.
- **Harapan** — Lab lengkap tetap terlihat pada lapisan sebelumnya. Nama dependensi yang gagal muncul dan pemulihan dapat diulang.
- **Hasil** — V27 menampilkan delapan aset lingkungan di log dan ruangan yang lengkap. Pemutusan js/environment-parts.js menyisakan ruang V26. Sesudah dicoba lagi, pemutusan js/desk-drawers.js menyisakan V27. Percobaan berikutnya mengaktifkan V28. Tidak ada pesan gagal saat muat normal. Uji cache mencatat 36 sumber tanpa transfer saat muat ulang dibanding 1 pada awal, satu set kontrol dan data penanda tetap utuh. Nilai nol transfer hanya indikator penggunaan cache.
- **Bukti** — baseline.log, final-scenes.log, recovery.log, warm.log, base/Spawn.png, views/Pemulihan-V26.png, views/Pemulihan-V27.png

### T02 · HUD dan sentuhan · R06

**PARSIAL** · 844 × 390, 812 × 375, 720 × 360 dan 1280 × 720 DPR 0,26. Potret 390 × 844 DPR 1. Ringan

- **Langkah** — Periksa kotak HUD saat berjalan dan memeriksa perangkat. Tahan joystick dan kanvas. Gerakkan joystick bersamaan dengan geser pandangan. Ketik, seleksi, salin, tempel dan tekan Esc di desktop. Ubah orientasi.
- **Harapan** — Kontrol tidak saling menutup, teks permainan tak terseleksi, editor tetap menerima masukan. Potret memberi petunjuk.
- **Hasil** — Tidak ada benturan pada elemen HUD terukur. Jari kedua mengubah sudut saat mata berpindah. Seleksi kanvas dan joystick kosong. Notepad dapat menempelkan teks. Tampilan potret awal dan uji setelah melepas kunci landscape memperlihatkan petunjuk rotasi. Satu pembacaan 900 ms setelah kembali ke potret saat fullscreen masih mencatat overlay tersembunyi. Periksa lagi di HP. Navigasi Back perangkat, menu Google, notch dan gulir semua aplikasi belum terverifikasi.
- **Bukti** — motion.log, pc.log, objects.log, warm.log, views/Potret.png, views/Sakelar.png

### T03 · Ketukan dan penghalang · R03, R06

**PASS** · 844 × 390 DPR 0,26 dan 1000 × 560 DPR 1, Ringan

- **Langkah** — Ketuk tiga sakelar satu per satu. Geser kamera di atas sakelar. Uji pintu, jendela, remote dan alat meja. Arahkan sentuhan ke jendela saat kisi turun.
- **Harapan** — Hanya sasaran terdekat bereaksi. Perubahan zona satu per satu tanpa panel tambahan.
- **Hasil** — Zona berubah dari 111 ke 011, 001 dan 000. Seretan tidak menambah toggle. Kisi yang menutup mengambil ray ke pegangan. Tombol buka pada pegangan dan tutup pada daun jendela berhasil. Remote mengubah AC dari 25 ke 26, kembali 25 lalu mati. Osiloskop membuka alat yang benar. Batas penghalang diuji pada sampel objek.
- **Bukti** — motion.log, objects.log, walk.log, views/Sakelar.png, views/Osiloskop.png

### T04 · Laci dan isi · R01

**PASS** · 1000 × 560 DPR 0,86 dan 1. Ulang DPR 0,26, Ringan

- **Langkah** — Uji ray menuju masing-masing muka. Jalankan dua siklus buka dan tutup per laci pada mesin. Periksa perpindahan akhir dan ketersediaan mesh isi. Klik atau ketuk sampel kiri dan kanan. Ambil, kembalikan lalu bawa satu komponen.
- **Harapan** — Setiap ID menunjuk laci yang berbeda, posisi akhir kembali nol, isi ikut bergeser.
- **Hasil** — Lima kabinet 50 kotak dan lima unit 3 laci menghasilkan 265 sasaran dan 1.060 perubahan per putaran pengujian. Seluruh model isi berhasil dimuat. Foto sampel menunjukkan isi bawaan model serta tambahan komponen V26. Tes 265 menggunakan ray dan langkah waktu terkontrol, bukan 265 ketukan jari manual. Kode petunjuk mengikuti penomoran per blok pada label cetak. Laci kembali tertutup saat inisialisasi. Pengujian pembalikan F03 di cycles.log menghasilkan 50%, 25% dan nol.
- **Bukti** — drawers.log, objects.log, walk.log, cycles.log, views/Kiri-kenmaster.png, views/Kanan-kimplast.png

### T05 · Kursi bergerak · R09, R10

**PASS** · 844 × 390 DPR 0,26 dan 1000 × 560 DPR 0,58–1, Ringan

- **Langkah** — Geser PC 01, PC 05, kursi guru, elektronika dan servis. Coba geser melewati batas lalu duduk. Keluar dan masuk kembali. Periksa penyangga air.
- **Harapan** — Kursi tetap dalam area, pandangan mengikuti posisi, penyangga air tetap.
- **Hasil** — Lima posisi berubah secara mendatar. Seretan besar berikutnya tidak melewati batas. Penempatan kursi tersimpan dalam tav.v28.seats. Mata PC dan elektronika mengikuti koordinat baru. Servis beralih ke mode in-service. Penyangga dispenser memakai transform terpisah tanpa target geser. Uji tidak meliputi semua kemungkinan pasangan posisi.
- **Bukti** — motion.log, pc.log, pc2.log, objects.log, scan/appliances.json

### T06 · Enam desktop · R02, R09

**PASS** · 1000 × 560 DPR 0,78 dan 0,58, Ringan

- **Langkah** — Ketuk kursi lalu monitor di PC 01, 02, 03, 05, 06 dan guru. Kembali ke tampilan kursi, berdiri dan kunjungi lagi. Isi dua dokumen berbeda dan periksa daya PC 03.
- **Harapan** — Enam sesi terpisah, pekerjaan terlihat dari ruang 3D, Pos PC 04 tetap meja elektronika.
- **Hasil** — Enam desktop masuk ke mode layar penuh dan kembali ke kursi dan berdiri. Dokumen PC 01 dan 02 berbeda setelah beralih. Teks dan nama aplikasi terlihat pada monitor. Masalah tombol daya PC 03 di percobaan pertama diperbaiki lalu diuji ulang. Siklus penuh berulang diprioritaskan di PC 01 dan 03. Tampilan kecil adalah ringkasan dinamis. Penyuntingan lengkap dilakukan di monitor penuh.
- **Bukti** — pc.log, pc2.log, views/Duduk-PC01.png, views/Berdiri-PC01.png, views/Monitor-Penuh.png, views/Kursi-guru.png

### T07 · Aplikasi dan komunikasi PC · R02

**PASS** · 1000 × 560 DPR 0,25–0,78, Ringan serta perpindahan HD

- **Langkah** — Buka seluruh entri aplikasi, amati data ringkasan, kirim slide guru dan siswa, coba pesan dengan sumber atau sesi salah, putuskan daya virtual, pulihkan, uji lock, restart, shutdown dan boot.
- **Harapan** — Aplikasi dan data mengikuti sesi. Hanya guru dapat menyiarkan slide. Pemutusan daya tidak menghapus dokumen yang sedang terbuka.
- **Hasil** — Sebelas entri dibuka, termasuk Environment Center. Robot bergerak dan dua pekerjaan printer bertambah selama memakai PC. Sesi lama, sumber asing dan kunjungan nonaktif ditolak pada jalur yang diuji. TV menyetujui pengiriman dan pemulihan oleh guru. PC siswa tidak mendapat akses. Setelah listrik kembali, teks Dokumen sebelum padam masih ada. Daya PC 03, kunci dan restart teramati. Tidak semua operasi edit setiap aplikasi dicoba.
- **Bukti** — pc.log, pc2.log, bridges.log, regress.log, views/Aktif-pc1.png, views/Aktif-guru.png

### T08 · Elektronika dan servis · R01, R03, R09

**PASS** · 844 × 390 dan 1000 × 560 DPR 0,26–1, Ringan

- **Langkah** — Duduk, pilih osiloskop, kirim komponen dari meja PC, buka simulator dari desktop, coba alat dan proyek lokal. Pindah ke bangku servis.
- **Harapan** — Layar alat dan pilihan komponen mengikuti alat fisik. Tampilan servis lama tetap dapat dibuka dan ditutup.
- **Hasil** — Ketukan osiloskop menampilkan alat terkait. Dioda dari PC 05 dipilih di breadboard. Jembatan aplikasi membuka Electronics Lab, multimeter melaporkan 4,00 V dalam uji virtual, perubahan input dan program tercermin di keluaran. Tersedia jalur simpan dan buka. Data rusak dan kuota disimulasikan pada penyimpanan Electronics. Tampilan meja servis menjalankan kamera khususnya sendiri. Tidak semua skenario servis diulang.
- **Bukti** — objects.log, motion.log, bridges.log, views/Bangku-Elektronika.png, views/Osiloskop.png, views/Bangku-Servis.png

### T09 · Gelas dan air · R05

**PASS** · 1000 × 560 DPR 0,75 dan 0,31, 812 × 375 DPR 1, Ringan

- **Langkah** — Ambil gelas, ketuk tuas, keluar sebelum penuh, minum hingga kosong. Isi penuh dan ketuk lagi. Bawa gelas, ketuk cepat dua kali dan kembalikan. Uji blur.
- **Harapan** — Satu gelas, jumlah air selalu antara nol dan penuh, suara aliran berhenti saat keluar.
- **Hasil** — Interupsi menyimpan sekitar 14,6% dan kedua indikator aliran serta audio mati. Air dapat habis tanpa menjadi negatif. Batas penuh 100%, lalu tersisa 66% dan 32%. Ketukan berturut-turut saat animasi tidak memicu dua kali minum. Saat dikembalikan, lokasi tunggal berubah menjadi tray. Uji kehilangan fokus memakai peristiwa sintetis. Suspensi paksa oleh OS ponsel belum diuji.
- **Bukti** — water.log, warm.log, retest.log, views/Aliran.png, views/Bawa.png

### T10 · Freezer dan tata letak · R04, R05

**PASS** · 1000 × 560 DPR 0,75 dan 1, Ringan

- **Langkah** — Buka, simpan dua botol, tutup dan buka lagi. Ambil satu botol, kembalikan ke dudukan, muat ulang. Isi ketiga tempat. Coba dudukan terisi dan benda tak sesuai. Hitung batas dan lintasan engsel.
- **Harapan** — Lokasi tetap konsisten dan tidak ada benda ganda atau perpotongan dengan dinding.
- **Hasil** — Dua botol tertinggal di dalam setelah siklus tutup. Botol kedua masih ada di slot1 sesudah muat ulang. Slot yang terisi menolak gelas. Slot terakhir menerima gelas. Dioda ditolak dan tetap bisa dipakai. Celah minimum antarkelompok 6,00 cm. Jarak minimum sapuan tutup dari dinding 5,20 cm pada 1.001 posisi. Kedua benda dapat digunakan terpisah.
- **Bukti** — water.log, objects.log, scan/appliances.json, scan/denah.svg, views/Peralatan.png, views/Dua-Botol.png, views/Freezer-Penuh.png

### T11 · Kisi dan jendela · R08

**PARSIAL** · 1000 × 560 DPR 1 dan 0,31 Ringan, DPR 0,33 HD dan Ringan terkontrol. 1280 × 720 DPR 1 HD dan Ringan

- **Langkah** — Ketuk kisi hingga naik. Buka dan tutup jendela lalu turunkan. Coba pembalikan dan pengaturan melalui Environment Center.
- **Harapan** — Nilai lift, kemiringan dan posisi bilah mengikuti input. Jendela tetap dapat dipakai.
- **Hasil** — Nilai operasi dan posisi aktual naik ke 100 lalu kembali 0. Kemiringan tersimpan 15°. Pegangan tertutup dapat diketuk langsung. Saat terbuka ray di area pegangan dapat mengenai daun jendela, yang menjalankan aksi tutup yang sama. Pemeriksaan visual tidak memperlihatkan benturan pada posisi akhir. Di SwiftShader satu frame dapat melewati seluruh animasi. Uji langkah waktu terkontrol di kedua mode membalik gerakan dari 37,52% ke 24,12% lalu nol. Kemiringan kembali 15°. Belum ada sapuan numerik seluruh rentang kemiringan dan engsel.
- **Bukti** — objects.log, retest.log, cycles.log, final-scenes.log, views/Kisi-Naik.png, views/Jendela-Terbuka.png, views/Kisi-Turun.png, qa/Jendela-HD.png

### T12 · Lingkungan V27 · R03, R07, R08

**PARSIAL** · 1000 × 560 DPR 0,32 dan 844 × 390 DPR 0,26 Ringan. Foto HD dan Ringan 1280 × 720

- **Langkah** — Pilih enam cuaca dan waktu, ubah lampu, kipas, remote, termometer, audio dan sumber daya virtual. Lihat koridor saat hujan.
- **Harapan** — Nilai sistem dan pusat lingkungan sinkron, lampu darurat aktif saat padam, cuaca di luar.
- **Hasil** — Cerah, berawan, mendung, kabut, badai dan hujan diterima. Waktu otomatis berjalan. Lampu zona, kipas low, tombol termometer, AC dan uji darurat merespons. Saat padam pengukur menunjukkan 0 W, kipas berhenti dan lampu darurat menyala. AudioContext berstatus running dan status spasial aktif. Hujan tampak pada tampilan luar. Belum diuji dengan mendengarkan langsung atau memindai setiap ruang terhadap partikel.
- **Bukti** — bridges.log, motion.log, baseline.log, final-scenes.log, qa/Hujan-HD.png, qa/Malam-HD.png, qa/Padam-HD.png

### T13 · Robot V25 · R03, R09

**PASS** · 1000 × 560 DPR 0,25 dan 0,31, Ringan

- **Langkah** — Kendalikan merah dan biru secara manual, lepaskan tombol, pilih otomatis, pause, duo, empat kamera dan Stop semua. Pantau Robot Studio.
- **Harapan** — Kedua robot bergerak sesuai mode. Masukan manual dilepas dan perintah stop bekerja. Kamera berpindah.
- **Hasil** — Perintah Studio mengubah robot merah menjadi RUNNING. Waktu dan jarak berubah dengan lima pembacaan sensor. Pada uji ulang setelah menunggu frame, kedua robot beralih MANUAL RUNNING ke READY saat tombol dilepas. Empat lensa dan pose berbeda terukur. Setelah keluar dari mode duo, ketukan Stop semua mengembalikan keduanya ke IDLE.
- **Bukti** — regress.log, retest.log, views/Kursi-pc1.png, views/Aktif-pc1.png

### T14 · Printer V22 · R03, R09

**PASS** · 1000 × 560 DPR 0,25 Ringan, foto 1280 × 720 kedua mode

- **Langkah** — Jalankan Creality, jeda, lanjut, batal dan konfirmasi. Mulai pekerjaan nama khusus KARNAS 28 dan pekerjaan logo pada Kingroon. Masuk PC, ambil kedua hasil dan simpan di rak.
- **Harapan** — Progres kedua pekerjaan bertambah saat pemilik kamera berganti. Rak menerima hasil cetak.
- **Hasil** — Status PRINTING, PAUSED, CANCELLED dan COMPLETED teramati. Progres dua pekerjaan naik saat Robot Studio aktif. Ke Rak membuka modal pemasangan. Hit dunia di belakang modal diblokir. Jumlah benda setelah konfirmasi menjadi satu, lalu dua. Aset printer, data animasi dan modul pembatas lama tidak diubah.
- **Bukti** — regress.log, scan/pemeriksaan.tsv, qa/Printer-HD.png

### T15 · Perbandingan visual · R07

**PASS untuk 12 pose, PARSIAL untuk inspeksi bergerak** · 1280 × 720 DPR 1. V27 HD, V28 HD dan V28 Ringan

- **Langkah** — Kunci cuaca dan jam simulasi, samakan pose, cek buffer, kesalahan GL dan penggunaan bayangan. Bandingkan 12 lokasi atau kondisi.
- **Harapan** — Kamera dan arah cocok. Pencahayaan, layar dan cara menggambar berubah sesuai mode tanpa mengganti sumber GLB.
- **Hasil** — Tiga rekaman mata dan rotasi identik pada seluruh 12 set. Semua 36 pembacaan GL bernilai nol. Peta kedalaman aktif pada 9 adegan HD dengan matahari dan nol pada Ringan. Pada meja terlihat layar aktif, perbedaan respons bahan, bayangan dan pencahayaan. Hujan, senja, malam serta padam ada di galeri. Tidak ada jaminan bebas kedipan dari gambar diam. Pergerakan partikel, fase animasi dan sebagian petunjuk sementara tidak disinkronkan antar-PNG.
- **Bukti** — kamera.json, baseline.log, final-scenes.log, base/, qa/, PERBANDINGAN-V28.html di root ZIP bukti

### T16 · Ketahanan grafis dan performa · R07

**PASS untuk pemulihan, FAIL untuk target FPS di SwiftShader** · 844 × 390 DPR 0,54, 812 × 375 DPR 1 dan 1280 × 720 DPR 1, HD dan Ringan

- **Langkah** — Paksa kegagalan ekstensi kedalaman dan hilangnya konteks WebGL. Uji coba lagi dan 12 kali pergantian mode yang menunggu frame baru. Ukur performa kedua mode dengan pose diam.
- **Harapan** — Peringatan jelas, alokasi bayangan dilepas di Ringan, muat ulang memulihkan lab. Sasaran 60 FPS HD dan 30 FPS Ringan.
- **Hasil** — HD tanpa depth memakai bayangan kontak disertai pemberitahuan. Saat kehilangan konteks, kode WebGL 37442 muncul sesuai simulasi. Pemulihan memerlukan Muat ulang, penanda simpanan utuh. Pada uji terpisah warm.log, 12 pergantian menghasilkan framebuffer bergantian 1 dan 0, tanpa kesalahan GL. Tidak ada bukti pertumbuhan pada penghitung tersebut. Angka HD 0,337 FPS dan Ringan 0,441 FPS. Penggunaan VRAM total, kebocoran jangka panjang dan FPS pada HP belum diketahui.
- **Bukti** — recovery.log, warm.log, benchmark.log, performance-hd.json, performance-light.json, views/Tanpa-Depth.png, views/WebGL-Terputus.png

### T17 · Integrasi dan kelengkapan · R01–R11

**PASS untuk berkas, PARSIAL untuk eksplorasi** · 1000 × 560 DPR 0,26 dan 0,75 Ringan. Pemeriksaan HTTP lintas profil

- **Langkah** — Buka pintu dari titik awal, telusuri jaringan langkah 7,5 cm dengan fungsi tabrakan permainan. Uji kursi guru, keluar dan berjalan. Gabungkan alat, botol, stok, komputer, simulasi dan muat ulang. Bandingkan semua hash.
- **Harapan** — Jalur ke setiap stasiun tersedia, pengguna dapat kembali berjalan, seluruh path dan dependensi sesuai.
- **Hasil** — Pintu terbuka penuh setelah 21 langkah simulasi. Dinding menolak akses sakelar dari luar. Pemindaian pertama menemukan 17 dari 18 titik karena titik berdiri lama di belakang meja guru. Setelah dipindahkan ke sisi kanan, pemindaian dari sana menjangkau seluruh 16 titik dalam ruangan, termasuk jalur ke pintu yang terbukti terhubung dengan koridor pada uji pertama. Setelah membuka layar PC guru, posisi berdiri dan sudut pandang kembali tepat. Mundur dengan keyboard berhasil mengubah XZ tanpa terperangkap. Pengujian memakai beberapa sesi dan pemilih lokasi. Data kursi di luar batas dan gelas ganda dikembalikan ke nilai aman. Posisi kursi valid dipertahankan. Satu sesi berjalan manual ke seluruh stasiun, pemantauan ganda semua timer dan audio berjam-jam belum dilakukan.
- **Bukti** — walk.log, teacher.log, cycles.log, objects.log, regress.log, warm.log, scan/hasil.json, scan/pemeriksaan.tsv, scan/referensi.tsv, VERIFIKASI-V28.txt di luar ZIP


## Hasil teknis dan perbaikan

- **Versi V27 yang pernah kehilangan berkas.** `js/environment-parts.js` masih diperlukan. Ukuran file ini 13.033 byte dan hash-nya sama dengan commit dasar. Berkas tersebut dan delapan GLB lingkungan divalidasi melalui jalur pemuatan sebenarnya. Kesalahan `ERR_FAILED` di recovery.log sengaja dipicu untuk menguji kegagalan jaringan. Gunakan langkah perbaikan di panduan, khususnya jika V27 belum lengkap.
- **Input.** Percobaan awal di pc.log gagal pada tombol daya akibat jangkauan dari posisi berdiri. Setelah diperbaiki, pc2.log menunjukkan shutdown dan boot. Percobaan awal motion.log mendapati jendela belum dapat dijangkau dari tampilan kisi. Jendela telah diuji ulang dengan jangkauan khusus dan batas pegangan yang diperbarui di objects.log. Ketukan pada area penutup ketika daun sudah terbuka tetap mengaktifkan penutupan.
- **Laci dan layar.** Setelah pemeriksaan gambar, label petunjuk laci paling atas pada blok kedua dikoreksi dari J3 menjadi F03 mengikuti model. objects.log merekam tahap sebelum koreksi. walk.log mengulang kelima meja dan mengonfirmasi F03 di kiri dan kanan. Layar kini ditandai untuk pembaruan saat sesi atau mode grafik berubah. Pekerjaan rendering laci tertutup digabungkan menurut bahan. Isi model GLB asli tetap melekat pada laci ketika komponen stok pilihan dibawa.
- **Jalur.** Pengujian awal pintu melewati batas tunggu 240 detik saat beberapa sesi WebGL berjalan serentak. Pengulangan dengan DPR 0,26 mencatat posisi engsel setiap langkah hingga terbuka. Titik berdiri saat memilih Kursi guru berubah dari (0,12, −4,43) menjadi (2,10, −3,76) di bidang XZ. Posisi kursi dan meja tetap. Uji jalur menilai apakah ada titik yang dapat dilewati dalam 10 cm dari koordinat sasaran, pada posisi awal furnitur. Uji kedua memeriksa dari sisi dalam dengan pintu tertutup sehingga tidak mencakup titik luar.
- **Waktu pemeriksaan.** Pada regress.log pembacaan kamera dan tombol stop diambil sebelum frame baru. retest.log menunggu frame berikutnya sehingga keempat kamera dan penghentian robot dapat diamati. Tombol di belakang prModal memang diblokir saat pemilih rak aktif. Pada uji objects.log kamera servis baru mulai animasi berdiri saat sesi berakhir. Uji ulang di teacher.log menunggu selesainya animasi setelah mengetuk Berdiri dan mengonfirmasi kembalinya kontrol berjalan.
- **R11.** Pemeriksaan perubahan sumber dan hash aset tidak menemukan model, cakupan karakter, sistem misi, EXP maupun perubahan pada lemari piala. Fungsi dan data proyek lama tidak dihapus. Tidak ada penambahan GLB, akun, API eksternal atau engine baru.

## Pemeriksaan berkas

|Pemeriksaan|Hasil|
|---|---|
|Pohon V27|166 berkas yang dilacak. Tidak menghitung direktori Git.|
|Pohon setelah pembaruan|172 berkas termasuk dokumen yang diwarisi. 6 ADD, 12 REPLACE dan 154 KEEP. 0 DELETE.|
|HTTP dan nama berkas|172 respons HTTP 200 dengan isi byte demi byte sama pada pemeriksaan menyeluruh di server uji.|
|Model dan data|70 GLB versi 2 dan sumber bawaan, 9 dokumen JSON serta 83 rentang data animasi terhadap dua BIN tervalidasi.|
|Sintaks|53 pemeriksaan node --check terhadap berkas JS dan skrip HTML termasuk 10 aplikasi tertanam. Environment Center dimuat dari HTML sendiri.|
|URL|53 referensi literal HTML, CSS dan JS diperiksa. Modul yang namanya dibentuk dinamis diperiksa lagi lewat registry, daftar berkas, hash dan pemuatan di browser. shoe-rack.glb termasuk file warisan yang tidak ditemukan sebagai referensi literal langsung dan tetap tersedia.|
|Distribusi|CRC, isi, SHA-256 file satuan dan ZIP, pemasangan ulang, serta uji browser akhir dicatat di VERIFIKASI-V28.txt. Manifest mencantumkan semua 172 path sesuai kelompoknya.|

## Ringkasan performa

Pengukuran pose diam 1280 × 720 DPR 1 di lintasan robot dalam kondisi cerah pukul 12.00. Pemanasan lebih dari 15 detik per mode, dilanjutkan lebih dari 60 detik pencatatan. Rincian dan sampel ada di `PERFORMANCE-V28.md` serta log JSON.

|Mode|Buffer WebGL|FPS|Rerata ms/frame|P95 ms|Panggilan gambar|
|---|---|---:|---:|---:|---:|
|HD|1280 × 720|0,337|2.963,6|3.144,8|630|
|Ringan|1050 × 591|0,441|2.266,6|2.506,9|630|

Ringan merender 32,7% lebih sedikit piksel. FPS terukur naik 30,8% terhadap HD dengan sumber geometri yang sama. Kedua mode sangat lambat pada SwiftShader. Hasil ini belum dapat digunakan untuk memprediksi FPS di HP. Peta kedalaman 2048 bekerja pada profil uji. Profil 4096, antialias di beragam driver dan resolusi internal 1440p belum diverifikasi.

## Sebelum persetujuan stabil

1. **NOT TESTED** pada HP Android asli. Uji Back, putar layar sambil berpindah POV, safe area, tahan lama, keyboard virtual dan pengeditan aplikasi. Uji pemulihan bila tab ditangguhkan OS.
2. **NOT TESTED** pada GPU fisik. Ambil sampel sepuluh menit atau lebih untuk memeriksa suhu, tersendat, konsumsi memori, bayangan bergerak, hujan dan keterbacaan layar. Dengarkan audio stereo dari jarak berbeda sambil mencoba mute.
3. **NOT TESTED** di GitHub Pages untuk V28. Seluruh uji berasal dari server pengembangan lokal di subpath proyek. Pemilik dapat membandingkan hasil setelah mengunggah dengan panduan. Tidak ada layanan produksi yang diubah.
