# Panduan uji dan upload · LAB TAV KARNAS V25 Preview

## Periksa versi terlebih dahulu

**Patch ini hanya ditujukan untuk salinan commit `0cd2ef20cb3e1353f967797de0aab4293545599c` dengan tampilan V23.1.** Periksa [riwayat main](https://github.com/beamatav/Lab-TAVKARNAS/commits/main/) sebelum memakai paket. File desktop dari lampiran berlabel TAV OS V24, tetapi situs V24 STABLE lengkap belum tersedia untuk dibandingkan.

- Jika sudah punya **V24 STABLE terintegrasi**, simpan versi itu. Jangan menimpa `index.html`, `js/lab.js` atau host TAV OS milik V24 dengan berkas pratinjau ini. Gunakan cabang terpisah dari commit yang tercantum di atas jika ingin menguji. Versi stabil terpisah perlu dibandingkan sebelum port ke V24.
- Jika repo masih sama dengan [snapshot V23.1](https://github.com/beamatav/Lab-TAVKARNAS/tree/0cd2ef20cb3e1353f967797de0aab4293545599c), paket sudah membawa integrasi PC yang dibutuhkan. Desktop memakai aplikasi bawaan dari ZIP HTML milikmu. Tidak perlu menyalin ZIP HTML atau mengunggah sembilan aplikasi lain satu per satu.
- Simpan salinan branch sebelum perubahan. Pratinjau ini tidak dipublikasikan oleh Codex.

## Urutan dan tujuan file

Ekstrak `Lab-TAV-V25-PATCH.zip` ke folder sementara. Semua jalur di bawah dihitung dari root repositori. **ADD** menambahkan berkas, **REPLACE** mengganti seluruh isi berkas dan **DELETE** tidak ada. Ukuran dalam byte.

| Urutan | Aksi | Lokasi file | Byte |
|---:|---|---|---:|
| 1 | ADD | `css/tav-pc.css` | 727 |
| 2 | ADD | `css/robotics.css` | 5485 |
| 3 | ADD | `css/robot-studio.css` | 2042 |
| 4 | ADD | `js/tav-pc.js` | 3078 |
| 5 | ADD | `js/robot-drive.js` | 9124 |
| 6 | ADD | `js/robot-panel.js` | 6027 |
| 7 | ADD | `js/robot-lab.js` | 10501 |
| 8 | ADD | `js/robot-studio.js` | 4164 |
| 9 | ADD | `os/TAV-Robot-Studio-V1.html` | 22663 |
| 10 | ADD | `os/TAV-OS-Desktop-Engine-V1.html` | 1096547 |
| 11 | REPLACE | `js/lab.js` | 82013 |
| 12 | REPLACE | `index.html` | 5075 |
| 13 | ADD | `CHANGELOG-V25.md` | 4377 |
| 14 | ADD | `QA-V25.md` | 8527 |
| 15 | ADD | `UPDATE-GUIDE-V25.md` | 4977 |

Tiga dokumen Markdown opsional untuk situs. Semua file situs lainnya diperlukan bersama-sama.

## Dari HP melalui browser GitHub

1. Dari commit dasar buat cabang uji tersendiri, misalnya `uji-robot-studio`. Pastikan nama cabang ini yang dipilih sebelum upload setiap folder.
2. Unggah berkas CSS ke folder `css/`, lalu modul baru ke `js/`. Buat folder `os/` di root untuk dua berkas HTML. Dari browser HP, folder dapat dibuat dengan **Add file → Create new file** dan nama `os/.gitkeep`. Hapus hanya penanda sementara tersebut setelah kedua file HTML masuk.
3. Unggah `js/lab.js` ke `js/` lalu `index.html` ke root. Pertahankan kapitalisasi dan ekstensi. Jika HP menambahkan ` (1)` atau `.txt` ke nama unduhan, pulihkan nama dari tabel.
4. Periksa daftar berkas berubah. Tidak ada penggantian pada `assets/`, `.nojekyll`, workflow, atau berkas versi sebelumnya selain kedua file REPLACE. Jangan mengunggah ZIP mentah atau folder tambahan yang membungkus situs.
5. Uji salinan lengkap melalui server HTTP. Di PC, jalankan `python3 -m http.server 8000` dari folder yang berisi `index.html` dan buka [localhost](http://localhost:8000/). Membuka lewat `file://` dapat memblokir aset WebGL dan komunikasi antarframe.
6. Simpan di cabang uji hingga sesuai. Jika disetujui untuk publikasi, gabungkan semua perubahan lewat satu pull request. Pertahankan **Pages → Deploy from a branch → main → /(root)**. Tidak perlu workflow khusus.

## Verifikasi setelah pemasangan

- Buka [situs](https://beamatav.github.io/Lab-TAVKARNAS/) di tab baru. Muat ulang tanpa cache dan cek tulisan **V25 PREVIEW**.
- Dari **Meja komputer**, tekan **Duduk** dan buka **Robot Studio**. Pastikan **Lab 3D** terhubung. Ubah kecepatan, pilih robot dan tekan **Mulai**, lalu **Berdiri**. Pastikan robot yang sama bergerak di ruangan.
- Pilih **Lintasan robot**, buka **ROBOTICS LAB**, lalu coba **Duo**, Manual, jeda, reset, kamera, cubit dan keluar. Uji kedua urutan finis. Pastikan joystick eksplorasi kembali.
- Uji Editor 2D, penyimpanan proyek, workshop, dua printer, rak hasil cetak, TV guru dan pemulihan Safety Gate. Cek freezer, dispenser, jendela, pintu dan remote AC.
- Bila hanya editor lokal yang muncul, buka aplikasi lewat PC di dalam lab. Cek dua nama berkas di `os/`, tiga CSS, modul JS dan pastikan semua dimuat dari origin yang sama. Pada HP gunakan landscape.

## Kembali ke versi sebelumnya

Bila patch hanya di cabang uji, kembali ke branch stabil tanpa menggabungkan perubahan. Sesudah penggabungan, gunakan **Revert** pada pull request patch. Alternatifnya pulihkan dua berkas REPLACE dari commit sebelum instalasi dan tarik hanya file ADD milik patch dalam satu perubahan terpisah. Jangan menghapus data penyimpanan browser. Bila titik awalmu V24 tersendiri, pulihkan dari snapshot V24 milikmu. Commit pembanding di sini adalah V23.1 sehingga tidak dapat memulihkan V24 yang belum tersedia.

