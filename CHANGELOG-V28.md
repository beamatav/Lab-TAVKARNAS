# LAB TAV KARNAS · V28 Playable Preview / RC

**Build 28p1.** Patch bertahap terhadap V27 `cdf730eb5ab91964695c3f36c825f6769773c004`. Enam berkas baru, dua belas pengganti, tanpa penghapusan. Mesin tetap WebGL 1 dan semua GLB berasal dari versi sebelumnya.

## Cara mencoba

Pilih lokasi dari daftar di kanan bawah atau berjalan dengan joystick maupun WASD. Ketuk objek, lalu seret area kosong untuk melihat sekitar. Tekan **E** atau Enter untuk objek di tengah pandangan jika fokus berada pada area permainan. Tombol **Kembali**, **Berdiri**, dan Esc mengikuti tampilan yang aktif. Di aplikasi, tutup dialog yang masih terbuka dahulu.

|ID|Perubahan dan cara memakai|
|---|---|
|R01|Pada PC 01, 02, 03, 05 dan 06, ketuk muka laci Kimplast atau Kenmaster. Ada tiga laci putih dan 50 kotak kecil per meja. Ketuk lagi bagian depan untuk menutupnya. Isi dapat dipilih, dikembalikan dengan mengetuk posisi yang sama, atau dibawa ke breadboard untuk memilih komponen di Electronics Lab. Stok virtual terisi kembali.|
|R02|Ketuk kursi, lalu layar. Setelah memakai aplikasi, pilih **Kembali ke kursi** dan **Berdiri**. Di ruang 3D, monitor menampilkan ringkasan aplikasi aktif dari data desktop dan status simulator. Tombol kecil pada bingkai mengatur daya. Lima PC siswa dan satu PC guru memiliki sesi terpisah.|
|R03|Tiga rocker sakelar menyalakan zona masing-masing. Pintu, jendela, kipas, tombol termometer, lampu darurat, remote AC, robot, printer, alat meja dan benda di area minum memakai area sentuh yang mengikuti posisi fisik. Arahkan remote ke AC seperti sebelumnya.|
|R04|Freezer, dispenser, penyangga dan galon bergeser serta membesar sekitar 12%. Jarak terdekat antarkelompok sekitar 6 cm. Dudukan air tidak ikut bergeser saat kursi lain dipindahkan.|
|R05|Ketuk gelas, lalu tuas hijau untuk mengisi atau berhenti. Kembali dan ketuk gelas yang dibawa untuk minum. Kembalikan di dispenser atau taruh di freezer. Ketuk tutup, pilih botol di sisi luar, lalu ketuk dudukan dalam yang kosong. Tersedia tiga tempat untuk dua botol dan satu gelas.|
|R06|Aksi yang sudah dapat dipicu melalui objek disembunyikan setelah modul siap. Petunjuk muncul sebentar. Daftar lokasi, tombol kualitas, layar penuh, joystick, navigasi modal, kontrol di aplikasi, dan pemulihan tetap tersedia.|
|R07|HD memakai pencahayaan lokal, detail bahan, respons kilap, pantulan lantai dan bayangan arah terfilter. Ringan mengurangi piksel, penyaringan, bayangan, frekuensi pembaruan layar dan partikel. Geometri serta mekanik sama. Laci tertutup dengan bahan serupa digambar bersama.|
|R08|Ketuk kisi untuk mengangkat atau menurunkan. Ketuk kembali saat bergerak untuk membalik arah. Environment Center tetap mengatur kemiringan dan persentase. Setelah terangkat, ketuk pegangan jendela.|
|R09|Posisi mata mengikuti kursi PC, meja guru, servis, atau bangku elektronika. Kamera khusus disediakan untuk dispenser, freezer, kabinet dan perangkat dinding. Printer dan robot tetap memakai tampilan khusus sebelumnya.|
|R10|Seret dudukan sebelum duduk. Jarak geser dibatasi area meja, lintasan, penghalang, kursi lain dan posisi pemain. Ketukan pendek digunakan untuk duduk.|
|R11|Cakupan V29 tetap ditunda. Tidak ada NPC, karakter, misi atau EXP baru. Model dan tata letak lemari piala dipertahankan.|

## Kompatibilitas dan batasan

- PC 04 tetap menjadi Electronics Workbench. Proyek Electronics, servis virtual, dua robot, dua printer, koleksi hasil cetak, audio spasial, cuaca, waktu dan Environment Center memakai sistem lama. Keluaran TV tetap khusus guru.
- Satu ketukan saat berdiri pada layar juga dapat membawa pemain ke kursi. PC yang belum dipakai menampilkan layar sambutan. Monitor 3D menggunakan tekstur dari data aplikasi, judul, isi ringkas, pratinjau kanvas dan telemetri. Teks panjang dipotong sesuai ruang. Untuk menyunting atau melihat tata letak lengkap, ketuk monitor saat duduk.
- Status jendela dan pekerjaan yang belum disimpan dipertahankan selama sesi berpindah kursi. Simpan dokumen di aplikasi sebelum shutdown, restart atau memuat ulang situs. Salinan awal draf lama diambil hanya jika ruang penyimpanan PC tersebut masih kosong. Preferensi grafis dan keadaan lab digunakan bersama.
- Posisi kursi, lokasi tiga benda dingin dan isi gelas disimpan secara lokal. Laci kembali tertutup dengan stok lengkap saat memuat ulang. Tutup freezer kembali tertutup. Animasi minum menolak ketukan berulang sampai gerak sebelumnya selesai. Tidak ada simulasi suhu minuman.
- Area sentuh memakai bentuk geometris yang mengikuti bagian benda. Beberapa alat tetap membuka panel simulator. Perpindahan kamera utama langsung ke titik aman. Efek pantulan dan pencahayaan tidak menggunakan ray tracing. Peta bayangan bergantung pada dukungan GPU.
- Perangkat fisik dan GPU perangkat keras belum diuji. Baca `QA-V28.md` dan `PERFORMANCE-V28.md` sebelum memutuskan rilis stabil.


## Catatan integrasi untuk pengembang

|Modul|Peran dan antarmuka|
|---|---|
|`interaction-core.js` dan `interaction-world.js`|`ray` memetakan input kanvas, `closest` mencari batas terdekat, `gestures` menangani ketuk dan seret. `create` memasang integrasi dengan lab. `choose`, `leave`, `camera` dan `occupied` mengatur pandangan. `record` merekam kamera yang benar-benar dipakai untuk menggambar. `dispose` melepas pendengar dan sumber daya.|
|`desk-drawers.js`|`organizers` membagi kabinet berdasarkan meja dan simpul GLB. `register`, `tick` dan `draw` memakai posisi bagian yang sama. Kenmaster diberi nomor A01–E05 di blok bawah dan F01–J05 di blok atas sesuai urutan label dari atas ke bawah dalam satu blok.|
|`station-screens.js` dan `tav-pc.js`|`screens` mengelola pembaruan dan penggambaran tekstur. `seat`, `full`, `toggle`, `supply` dan `preview` menghubungkan kursi, monitor dan daya. `TAVDesktop.viewModel()` menyediakan data tampilan dari desktop lokal.|
|`cold-storage.js` dan `environment-utilities.js`|`storage` mengelola lokasi gelas, botol dan gerakan minum. `zoom` dan `fridge` memilih kamera. `stop` menghentikan aliran. `register`, `tick` dan `draw` menggunakan posisi dispenser dan engsel freezer dari utilities.|
|`electronics.js` dan `service-camera.js`|`targets` dan `focusTool` membuka alat. `stock` dan `selectStock` berbagi pilihan komponen yang sudah ada. `TAVCamera.seat` mengikuti pergeseran bangku.|
|`models.js`, `environment-render.js` dan `lab.js`|Loader menambahkan data normal dan bahan. `renderer` memasang program WebGL, pencahayaan, peta kedalaman dan diagnostik. Perulangan lab menjalankan pembaruan simulasi serta tahap render.|
|`environment-world.js`, `environment-view.js`, `environment-state.js`|Pengendali lingkungan memakai kembali preferensi, transform, siklus waktu, lampu dan status bilah milik V27.|
|`interaction.css` dan `index.html`|Mode HUD ringkas hanya aktif ketika integrasi siap. Halaman utama memuat versi berkas yang sesuai dan menyediakan jalur coba lagi.|

Posisi saat memilih **Kursi guru** diatur di sisi kanan meja agar pemain dapat berjalan kembali ke lorong. Kamera saat duduk tetap mengikuti kursi. 

