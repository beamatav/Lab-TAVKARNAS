# Uji performa V28 · V28-28p1

**Ringan memakai 32.7% lebih sedikit piksel dan mencatat kenaikan FPS 30.8% pada pengujian ini.** Geometri dan jumlah panggilan gambar sama pada kedua sampel akhir. Target 60 FPS HD dan 30 FPS Ringan belum tercapai pada renderer perangkat lunak ini. Kinerja pada GPU perangkat keras belum diketahui.

## Kondisi uji

- Dasar `cdf730eb5ab91964695c3f36c825f6769773c004`, salinan terpisah dengan 18 perubahan. Chromium headless 156.0.8078.79 melalui Playwright, Linux x86_64, WebGL 1.0, konteks dengan antialias. Renderer `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`. Kuota proses setara 4 CPU dan batas memori sistem 16 GiB. Tidak ada Android fisik maupun GPU diskret dalam hasil ini.
- URL HTTP memakai subfolder `/Lab-TAVKARNAS/`. Viewport 1280 × 720 CSS, DPR 1. Pilih Lintasan robot dan geser kamera dari (610, 330) ke (713, 263). Posisi mata `[-0.45, 1.54, 4.35]` meter. Vektor orientasi `[0.8702927, 0.4925348, 0.9829363, -0.1839465]`. Siang cerah, 12.00, jam otomatis mati, tanpa gerakan pemain selama sampel. Pose ini khusus benchmark. Pasangan di galeri memiliki verifikasi posisi sendiri.
- Satu proses uji peramban pada saat benchmark. Urutan HD lalu Ringan. Pemanasan minimal 15 detik per mode. Ambil sampel minimal 60 detik sesudahnya, tanpa pengambilan screenshot. Probe menghitung `drawArrays` dan `drawElements` serta interval `performance.now()` pada callback frame yang menghasilkan gambar. FPS = jumlah interval / durasi. P95 memakai urutan terdekat ke atas. Waktu mencakup penjadwalan browser, penyerahan WebGL, dan beban renderer perangkat lunak. Ini bukan pengukuran waktu GPU terisolasi.
- Data per frame ada di `logs/performance-hd.json` dan `logs/performance-light.json` pada ZIP bukti. Urutan kolom `rows` adalah interval ms, jumlah panggilan gambar, segitiga dan panggilan di pass kedalaman. Penghitung segitiga menghitung panggilan biasa, tanpa mengalikan instans ANGLE. Jumlah mesh GLB diverifikasi terpisah lewat kecocokan hash aset.

## Hasil pengukuran

|Build dan mode|Buffer|Pemanasan (s)|Durasi (s)|Interval|FPS|Rerata (ms)|Median (ms)|P95 (ms)|
|---|---|---:|---:|---:|---:|---:|---:|---:|
|V28 akhir · HD|1280 × 720|16.50|62.23|21|0.337|2963.6|2974.8|3144.8|
|V28 akhir · Ringan|1050 × 591|15.57|61.20|27|0.441|2266.6|2273.2|2506.9|
|Praoptimasi · HD|1280 × 720|15.22|62.78|24|0.382|2615.8|2532.9|3235.8|
|Praoptimasi · Ringan|1050 × 591|15.72|60.78|33|0.543|1841.7|1823.3|2030.9|

Pada V28 akhir, kedua mode mengirim rata-rata **630 panggilan** dan **1,298,725 segitiga terhitung** per frame. Saat kabinet tertutup, pengelompokan bahan menurunkan panggilan dari 1140 menjadi 630 (44.7%). FPS absolut sampel akhir lebih rendah dari sampel praoptimasi. Data ini mendukung pengurangan jumlah panggilan, tetapi tidak membuktikan peningkatan FPS akibat pengelompokan. Kedua sesi terjadi pada waktu berbeda dan sistem tidak menjamin beban CPU identik. Interval sampel sedikit karena proses software lambat. Kedua mode menghasilkan `gl.getError() = 0`.

## Anggaran grafik

|Fitur|HD|Ringan|
|---|---|---|
|Resolusi maksimum internal|2.073.600 piksel pada profil uji, hingga 3.686.400 pada profil mampu, DPR hingga 3|620.000 piksel, DPR hingga 1,12|
|Peta bayangan|Depth 2048 pada perangkat uji, upaya 4096 pada profil mampu lalu 2048, kontak jika gagal|Kontak, tanpa framebuffer bayangan|
|Filter tekstur|Anisotropi hingga 8× atau 16× sesuai profil dan ekstensi|1×|
|Bahan dan cahaya|Normal, kilap sesuai bahan, Fresnel, pantulan lampu dan jendela, detail permukaan, area cahaya lokal|Pencahayaan sederhana, material dan tekstur sumber sama|
|Layar PC yang tampak|1024 × 576, interval target dekat ≥145 ms|512 × 288, interval target dekat ≥310 ms|
|Hujan maksimum|800 segmen di luar|150 segmen di luar|

WebGL melaporkan batas tekstur 8192 dan renderbuffer 8192 piksel, AF hingga 16×, serta dukungan `WEBGL_depth_texture`. Profil kemampuan hanya perkiraan dari batas ukuran, memori yang dilaporkan browser dan identitas renderer. SwiftShader dikecualikan dari profil 4096. Tidak ada pembacaan VRAM fisik. Peta kedalaman digunakan pada HD siang dan tidak digunakan pada Ringan. Pose diam memakai kembali peta yang sudah dihitung. Sumber cahaya, bilah, posisi kursi, laci, tutup, pintu dan benda bergerak dapat membuat peta perlu dihitung ulang. Sinar matahari memakai PCF berbobot 4 × 4. Lampu ruangan memakai distribusi cahaya lokal, tanpa peta bayangan terpisah per lampu.

Estimasi alokasi dalam MiB untuk objek utama, tanpa overhead driver atau salinan CPU

- Enam tekstur PC RGBA8 memerlukan hingga 13,50 MiB pada HD atau 3,375 MiB pada Ringan. Tekstur dipakai ulang dan hanya dibuat untuk monitor yang tampak.
- Peta 2048 dengan depth 32 bit dan warna RGBA4 memerlukan sekitar 24 MiB. Versi 4096 sekitar 96 MiB. Ringan membebaskan keduanya. Driver dapat memilih penyimpanan lain.
- Atlas RGB8 4096 × 2048 dengan rantai mip sekitar 32 MiB, dapat membesar bila driver menyimpan empat kanal. Buffer warna RGBA8 dan kedalaman 32 bit satu sampel sekitar 7,03 MiB pada 1280 × 720 atau 4,73 MiB pada 1050 × 591. MSAA, buffer ganda, tekstur GLB lain, kanvas, iframe, geometri, dan compositor belum termasuk. Angka ini bukan total konsumsi perangkat.

## Batas verifikasi

Ukur ulang pada HP dan PC pemilik dengan posisi, waktu dan cuaca yang sama. Catat chipset, GPU, browser, suhu awal, DPR dan resolusi internal. Jalankan kedua mode setidaknya satu menit setelah pemanasan, lalu ulangi dengan hujan dan beberapa pekerjaan aktif. Belum ada angka 1440p, peta 4096, konsumsi baterai, pengaruh suhu atau performa Android fisik.
