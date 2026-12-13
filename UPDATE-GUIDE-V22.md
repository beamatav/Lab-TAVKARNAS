# Panduan upload V22 · Rak Hasil 3D

[Repository](https://github.com/beamatav/Lab-TAVKARNAS) · [V21 STABLE](https://github.com/beamatav/Lab-TAVKARNAS/tree/00e01a9bb884d7f4c1cd3d4938ffb8dffb96a224) · commit pembanding `00e01a9bb884d7f4c1cd3d4938ffb8dffb96a224`

## Pilih satu patch

| Kondisi awal | ZIP yang diekstrak | Tambah | Ganti | Hapus |
| --- | --- | ---: | ---: | ---: |
| V21 STABLE, termasuk main saat diperiksa | **Lab-TAV-V22-PATCH.zip** | 16 | 4 | 0 |
| V22 awal dengan Pajangan 3D di meja PC pojok | **Lab-TAV-V22-RAK-PATCH.zip** | 1 | 9 | 0 |

Gunakan satu kolom tabel sesuai kondisi saat ini. Kedua jalur menghasilkan situs yang sama. ZIP rak hanya berlaku jika patch V22 sebelumnya sudah terpasang lengkap. Bila tiga dokumen lama tidak diunggah, tambahkan versi barunya di root. Berkas terbesar adalah rak, sekitar 3,40 MiB.

## Upload dari HP atau PC

1. Ekstrak ZIP pilihan atau unduh file satu per satu. **Jangan unggah ZIP ke repo.** Pastikan nama, kapitalisasi dan ekstensi tetap persis. Hapus akhiran seperti (1) yang mungkin ditambahkan browser saat mengunduh. Simpan commit sebelum pembaruan.
2. Periksa main. Jika ada perubahan baru pada file pengganti, bandingkan dahulu agar perubahan tersebut tetap ada. Buat branch sementara, misalnya `patch/v22-rak`, dari main. Pastikan branch ini terpilih saat setiap upload.
3. Dari **V21**, unggah nomor 1–6 ke `assets/models/printing/`. Jika folder belum ada, di root pilih **Add file → Create new file**. Beri nama `assets/models/printing/FONT-LICENSES.txt`, salin isi lengkap berkas lisensi dan simpan. Buka folder baru tersebut, pilih **Add file → Upload files** dan unggah lima berkas lainnya. Lanjutkan nomor 7 di `css/`, 8–16 di `js/`, lalu 17–19 di root dan terakhir 20 di root.
4. Dari **V22 awal**, cukup tambahkan nomor 6 di `assets/models/printing/`. Ganti nomor 7 di `css/`, 10, 11, 13 dan 16 di `js/`, lalu 17–19 di root dan terakhir 20 di root. Lewati semua baris bertanda —. Tidak perlu mengunggah ulang logo, ganci atau font.
5. Periksa daftar perubahan branch sebelum merge. Gunakan nama file yang sama saat mengganti. Jangan menghapus folder, aset lama, atau `.nojekyll`. Jangan menambahkan workflow. Buka pull request ke main dan gabungkan setelah kamu menyetujui hasilnya.
6. Biarkan **Settings → Pages → Deploy from a branch → main → /(root)**. Tunggu publikasi otomatis, lalu buka [situs](https://beamatav.github.io/Lab-TAVKARNAS/). Jika menu lama masih tampil, muat ulang tanpa cache. Hindari membersihkan data situs karena koleksi tersimpan di browser.

## Daftar file lengkap

Jalur dihitung dari root repo. ADD berarti tambah, REPLACE berarti ganti seluruh file, dan — berarti lewati. Ukuran dalam byte sebelum kompresi. **Tidak ada file yang dihapus.**

| No. | Path GitHub | Dari V21 | Dari V22 awal | Byte | Alasan |
| ---: | --- | --- | --- | ---: | --- |
| 1 | `assets/models/printing/Logo_TAV_Print_V1.glb` | ADD | — | 1284112 | Logo TAV berelief asli. |
| 2 | `assets/models/printing/Logo_KARNAS_Print_V1.glb` | ADD | — | 1573524 | Logo KARNAS berelief asli. |
| 3 | `assets/models/printing/Ganci_Nama_Custom_V1.glb` | ADD | — | 230912 | Ganci kosong dengan Text_Anchor. |
| 4 | `assets/models/printing/FONT-LICENSES.txt` | ADD | — | 18087 | Hak cipta, sumber dan lisensi SIL OFL 1.1. |
| 5 | `assets/models/printing/relief.json` | ADD | — | 88826 | Data lokal kontur dan segitiga 4 gaya huruf. |
| 6 | `assets/models/printing/Rak_Hasil_3D_TAV_V1.glb` | ADD | ADD | 3567404 | Rak dinding asli dengan sembilan titik pajang. |
| 7 | `css/print-simulator.css` | ADD | REPLACE | 10755 | Tampilan slicer, nomor slot dan notifikasi di luar area rak. |
| 8 | `js/print-catalog.js` | ADD | — | 5499 | Tiga model, warna, skala dan relief nama. |
| 9 | `js/print-view.js` | ADD | — | 6223 | Pratinjau WebGL serta penampilan lapis demi lapis. |
| 10 | `js/print-shelf.js` | ADD | REPLACE | 3654 | Memasang rak di Wall_Anchor, memetakan sembilan slot dan menambahkan batas tabrakan. |
| 11 | `js/print-collection.js` | ADD | REPLACE | 3407 | Sembilan slot, validasi, ambil, pindah dan simpan. |
| 12 | `js/print-jobs.js` | ADD | — | 3040 | Progres, status dan suara setiap printer. |
| 13 | `js/print-simulator.js` | ADD | REPLACE | 22704 | Panel, kamera, pilihan slot, sentuhan dan mouse. |
| 14 | `js/service-audio.js` | REPLACE | — | 4745 | Memberi akses ke volume efek dan sumber suara V21. |
| 15 | `js/service-station.js` | REPLACE | — | 19931 | Memakai ulang pemuat GLB tanpa mendaftarkan cetakan sebagai alat servis. |
| 16 | `js/lab.js` | REPLACE | REPLACE | 78596 | Layout lab, kamera printer, kunjungan dan ketukan langsung pada rak. |
| 17 | `CHANGELOG-V22.md` | ADD | REPLACE | 4389 | Perubahan dan cara bermain. |
| 18 | `QA-V22.md` | ADD | REPLACE | 11423 | Hasil dan batas pengujian. |
| 19 | `UPDATE-GUIDE-V22.md` | ADD | REPLACE | 6960 | Urutan upload dan rollback. |
| 20 | `index.html` | REPLACE | REPLACE | 4323 | Memuat modul V22 dan memperbarui menu lokasi. |

## Cek setelah publikasi

- Buka **Pindah lokasi → Rak Hasil 3D**. Cek rangka hitam dan tiga papan kayu di samping papan informasi, dekat PC pojok. Ketuk rak atau tekan **Rak hasil 3D**. Sembilan slot terlihat, tiga per tingkat. Pada browser tanpa koleksi, rak kosong. Data pajangan V22 lama menggunakan nomor slot yang sama.
- Buka **Pindah lokasi → Printer 3D → Cetak 3D**. Coba dua printer, jeda salah satunya dan kembali. Ambil hasil jadi, pilih **Ke rak**, nomor kosong lalu **Letakkan di sini**. Periksa dengan **Inspeksi**. Pilih **Ambil** dan letakkan di slot lain. Muat ulang untuk memeriksa nama, warna, skala dan nomor slot pada browser, profil dan alamat situs yang sama. Letakkan hasil sebelum memuat ulang.
- Jika muncul **Pajangan PC pojok**, pengunduhan atau pembacaan rak gagal. Periksa `assets/models/printing/Rak_Hasil_3D_TAV_V1.glb` (3.567.404 byte), kapitalisasi, status publikasi dan ketersediaan file. Muat ulang setelah memperbaikinya. Tidak perlu menambah parameter URL atau menyunting kode.
- Pastikan lintasan ke sudut tetap terbuka, enam PC, lemari piala, meja guru, remote, pintu, robot dan workshop tetap berfungsi. Lihat [QA](QA-V22.md) sebelum menandai versi stabil di perangkat fisik.

## Rollback

Sebelum merge, cukup tutup PR. Setelah merge, gunakan **Revert** pada PR pembaruan terakhir lalu tinjau PR pemulihan sebelum menggabungkannya. Untuk kembali ke V21 bila dua patch pernah dipasang berurutan, batalkan patch rak lebih dulu lalu patch awal. Bila pemulihan manual diperlukan, buat branch dari main dan pulihkan empat file REPLACE dari commit V21 di atas. Hapus hanya 16 file ADD dari kolom V21 bila belum digunakan oleh versi lanjutan. Untuk kembali ke V22 awal saja, pulihkan sembilan file REPLACE dari commit sebelum patch rak dan hapus hanya GLB rak yang ditambahkan. Pertahankan semua aset lain. Periksa diff, publikasikan lewat PR dan uji navigasi serta workshop. Hindari force push.
