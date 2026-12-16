# Aset dan penempatan · V28

Seluruh **70 GLB** identik dengan V27 pada `cdf730eb5ab91964695c3f36c825f6769773c004`. Tidak ada aset GLB yang perlu dibuat atau diunggah. Tekstur sumber, UV, simpul, animasi printer, dua robot, meja servis dan lemari piala tetap menggunakan data lama. Seluruh perubahan fisik diatur ketika aplikasi berjalan. Hak dan lisensi aset proyek tetap mengikuti sumber pemilik. Tidak ada sumber pihak ketiga, lisensi eksternal baru, atau pengunduhan aset jarak jauh. Lisensi huruf cetak yang ada tetap di `assets/models/printing/FONT-LICENSES.txt`.

## Pengukuran fisik

Semua angka dalam meter. Ukuran di bawah memakai batas vertex pada posisi tutup tertutup sesudah rotasi, dalam urutan X × Y × Z. Titik asal adalah transform model, sehingga posisi galon yang dibalik dekat puncaknya. Pengukuran meliputi penyangga, dispenser dan galon secara terpisah.

|Versi|Benda|Skala|Translasi (X, Y, Z)|Dimensi dunia|
|---|---|---:|---|---|
|V27|MODENA|1.2800|(-3.49520, 0.00000, 3.26000)|0.7296 × 1.0624 × 0.7424|
|V27|Penyangga|1.2000|(-3.47000, 0.00000, 2.18000)|0.4676 × 0.5400 × 0.4676|
|V27|Miyako|1.2200|(-3.47000, 0.54000, 2.18000)|0.3682 × 0.5246 × 0.3782|
|V27|Galon 19 L|1.2200|(-3.47000, 1.66179, 2.18000)|0.3343 × 0.6002 × 0.3343|
|V28|MODENA|1.4350|(-3.45103, 0.00000, 3.22000)|0.8180 × 1.1910 × 0.8323|
|V28|Penyangga|1.3440|(-3.43500, 0.00000, 2.48200)|0.5237 × 0.6048 × 0.5237|
|V28|Miyako|1.3664|(-3.43500, 0.60480, 2.48200)|0.4124 × 0.5876 × 0.4236|
|V28|Galon 19 L|1.3664|(-3.43500, 1.86120, 2.48200)|0.3744 × 0.6723 × 0.3744|

Transform kolom untuk keempat benda memakai `X = tx + s·z`, `Y = ty + s·y`, `Z = tz − s·x`. Galon memakai `Y = ty − s·y` dan `Z = tz + s·x` karena dibalik terhadap sumbu lokal X. Matriks 4×4 lengkap, batas minimum dan maksimum, serta hasil sapuan engsel ada di `scan/appliances.json` dalam ZIP bukti. Lihat `scan/denah.svg`.

- **Jarak** antarkotak terdekat di sumbu Z berubah dari 47.50 cm menjadi 6.00 cm. Freezer membesar 12,11%, ketiga bagian dispenser masing-masing 12%. Jarak badan dispenser ke freezer sekitar 11.01 cm. Jalur akses ada di sisi +X. Penyangga air terkunci.
- **Freezer** memakai `Freezer_MODENA_Professional_V23.glb` dengan `Back_Wall_Anchor` dan `Floor_Anchor`. `Lid_Pivot` lokal (0, 0,794, −0,279) memutar `Lid_Outer`, `Lid_Inner`, `Lid_Gasket` dan `Lid_Handle` pada sumbu X hingga −1,48 radian. Sapuan 1.001 sudut atas delapan titik sudut setiap kotak bagian menghasilkan batas (-3.90297, 1.12791, 2.80385) hingga (-3.04205, 1.94878, 3.63615). Dinding dalam X = −3,955 menyisakan sekitar 5.20 cm. Model memiliki `Inner_Liner` dan `Basket`. Dua dudukan di keranjang dan satu penopang di rongga kanan memakai pusat lokal (−0.136, 0.553, ±0.099) dan (0.111, 0.510, −0.030). Dua botol, tutup, cincin dan dudukan berupa geometri putar lokal yang ringan. Botol tertinggi di keranjang berujung pada 1.052 m, di bawah sisi dalam tutup 1.128 m.
- **Air** memakai `Kursi_Bulat_Charcoal_V23.glb`, `Dispenser_Miyako_WD289HC_V23.glb`, dan `Galon_Air_19L_Transparan_V23_Transmission.glb` di `assets/models/environment/` bersama freezer. Rantai penempatan memakai `Dispenser_Anchor` → `Base_Anchor` lalu `Bottle_Anchor` → `Bottle_Mount_Anchor`. `Cool_Tap_Lever`, `Cool_Water_Visual_Anchor`, `Cup_Anchor` dan `Bubble_Anchor` tetap terkait transform. Gelas minum memakai geometri lama. Mug guru tetap di tempat.
- **Kursi** memakai satu mesh bangku yang sama. Lima titik awal PC adalah (±2.80, 0, Z monitor) pada meja yang sesuai. Servis (−0.62, 0, −2.834), elektronika (2.68, 0, −2.95) dan kursi guru (1.02, 0, −4.23). Kursi guru tetap memakai rentang vertex asal. Jejak bangku menghindari lintasan X [−2.375, 1.475], Z [−2.40, 3.30] dengan batas gerak per area dan jarak aman.
- **Laci** memakai `kimplast.glb` ukuran lokal 0,160 × 0,270 × 0,1685 dan `kenmaster.glb` 0,3014 × 0,430 × 0,1192. Titik awal di meja siswa memakai (x + s·0.205, 0.83, z + s·0.231) dan (x + s·0.243, 0.83, z + s·0.564515) dengan s = sisi meja ±1. Skala 1,45. Rotasi Y = −s·π/2. `Drawer1` sampai `Drawer3` bergeser 0,112 m lokal. `Drawer_u{0..1}_r{0..4}_c{0..4}` bergeser 0,077 m lokal sepanjang +Z. Bagian statis tetap diam. Sembilan tipe isi memakai model V26 individual, dimuat bersama sesuai kebutuhan.
- **Monitor** memakai `monitor.glb` dengan `LCD_flat_surface` dan `dell.glb` dengan `Screen_LCD`. Bidang emisif 0,6479 × 0,35424 dan 0,6372 × 0,3588 mengikuti orientasi layar. Pusat siswa (x + s·0.08278, 1.17194, Z monitor), guru (1.05, 1.2568, −3.503). Indikator kecil 28 × 12 mm di bingkai bawah berfungsi sebagai tombol daya. Isi layar digambar dari data aplikasi, tanpa izin menangkap layar.
- **Kisi** memakai `Window_Blinds_V1.glb` dan metadata `js/environment-parts.js`. Posisi rel bawah bergerak dari −1,635 ke −0,294 m lokal. Bilah, kemiringan dan tali lama tetap dipakai. Daun jendela membuka ke luar.
- **Material** memakai atlas asli `lab.png` 4096 × 2048, tekstur GLB dan mipmap. Tidak ada tekstur baru. Detail serat meja, plester, sambungan ubin, respons logam dan pantulan sumber cahaya dihitung shader. Atribut normal dan faktor bahan dikemas terpisah dari delapan float lama. Jika normal tidak ada, shader ruangan memakai turunan posisi. Pass khusus tetap mempertahankan pengolahan bahan dan transparansi masing-masing.
