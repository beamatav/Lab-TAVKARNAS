# LAB TAV KARNAS V25 PLAYABLE PREVIEW

**Advanced Robotics Playable Edition** untuk uji pengguna. Dasar pengembangan adalah [V24 Recovery · 2889418](https://github.com/beamatav/Lab-TAVKARNAS/commit/2889418c25536a613ca254af4e1f18f7463ae4d4). Patch belum dipublikasikan. Penetapan stabil menunggu uji HP pemilik.

## Bermain di ruang 3D

- Buka **Robotics Lab** dari menu lokasi, dekat lintasan atau dengan mengetuk robot. Pilih robot merah atau biru. **Duo** memulai keduanya di START. Gunakan Auto, kendali Manual, jeda, lanjut, stop, stop semua, reset satu atau seluruh sesi.
- Lima sensor virtual membaca permukaan yang dipetakan dari area 512 × 512 pada tekstur mat asli. Masker jalur membedakan cabang dan menjaga pembacaan di lingkaran persimpangan serta marka FINISH. Selisih pembacaan sensor mengendalikan kedua motor. Saat kehilangan garis, robot mencoba mencari garis sebentar, lalu berhenti dengan pesan jika gagal.
- Satu langkah fisika tetap 1/120 detik dengan waktu susulan yang dibatasi. Tabrakan menggunakan bentuk badan dan ruang START. Putaran roda dan pergerakan badan memakai geometri asli. Lap dicatat saat robot melintasi gerbang yang sesuai dari arah yang benar.
- Panel menampilkan sensor, motor, waktu, lap, persentase waktu garis terdeteksi, dan status kedua robot. Tiga slider mengubah pengendali virtual. Kamera Observer, Top Down, Follow dan Inspection tersedia dengan orbit dan zoom. Bunyi motor memakai saluran efek lab dan mengikuti mute.
- Auto tetap berjalan ketika panel ditutup atau pemain berdiri selama tab lab aktif. Manual memakai perintah singkat yang perlu diperbarui selama tombol ditahan. Lepas tombol, hilangnya fokus, perpindahan meja, atau berakhirnya sesi menghentikan kendali Manual.

## Robot Studio dan TAV OS

- Tujuh komputer dapat mengakses pasangan robot yang sama dalam satu tab. Peta menampilkan dua posisi dan penanda arah dari simulasi ruang 3D. Peta tidak menjalankan gerak robot tersendiri.
- Jendela aktif meminta sesi dan menunggu konfirmasi lab. Pesan diperiksa menurut sumber, asal, sesi, versi, kanal, urutan dan parameter. Data berkala dibatasi hingga delapan pembaruan per detik. Perintah memiliki balasan sendiri.
- **Latihan 2D** memakai editor lokal. Preset, edit titik, undo, simulasi, simpan, muat, ekspor dan impor tetap tersedia. Berkas rusak dan lintasan di luar batas ditolak. Editor tidak mengubah mat 3D. Tidak ada koneksi ke perangkat fisik.
- Protokol desktop V24 serta integrasi Slicer dan TV tetap dipakai. Konten sepuluh aplikasi bawaan dan wallpaper tetap identik di dalam Desktop Engine. Robot Studio terhubung dibuka melalui halaman terpisah saat dipilih. Editor bawaan tetap tersedia saat halaman Studio tidak dapat dibuka.

## Keandalan dan ruang lingkup

- Pemuatan inti V24, pengawas 60 detik, diagnostik aset dan tombol pemulihan dipertahankan. Modul robot dimuat terpisah setelah inti siap. Kegagalan modul ditampilkan bersama tombol coba lagi dan akses inspeksi lama.
- Revisi cache berkas situs yang berubah adalah `25p1`. Tidak ada paket eksternal, WebGL tambahan untuk robot, penggantian aset, perubahan struktur folder, atau konfigurasi deployment.
- Sebelas file situs diganti, tiga dokumen dan satu manifest ditambahkan, tanpa penghapusan. Lihat [panduan](UPDATE-GUIDE-V25-PLAYABLE.md), [manifest](MANIFEST-V25-PLAYABLE.tsv) dan [pengujian](QA-V25-PLAYABLE.md).
