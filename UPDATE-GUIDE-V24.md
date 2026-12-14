# Panduan pemasangan LAB TAV KARNAS V24 Recovery

Paket ini memulihkan antarmuka lab dan menambahkan TAV OS V24. Versi ini masih perlu kamu coba di HP. Tidak ada push, penggantian pengaturan Pages, atau publikasi otomatis oleh pembuat patch.

## Pilih acuan yang tepat

- Jika halaman saat ini bertuliskan **V25 PREVIEW**, ikuti kolom **main**. Acuannya [f41fe8f](https://github.com/beamatav/Lab-TAVKARNAS/tree/f41fe8f29d3005442252e9e7a8db0405c3ac40e9).
- Jika memasang pada salinan bersih [V23.1](https://github.com/beamatav/Lab-TAVKARNAS/tree/0cd2ef20cb3e1353f967797de0aab4293545599c), ikuti kolom **V23.1**.
- Periksa commit terakhir sebelum mengunggah. Jika ada perubahan sesudah commit pembanding, bandingkan dahulu delapan file situs di bawah agar pekerjaan lain tetap aman.
- `LAB-TAV-V25-BACKUP.zip` merupakan cadangan terpisah semua perbedaan V25 terhadap V23.1. Simpan di luar situs. Arsip ini hanya untuk arsip riwayat, jangan diunggah bersama V24.

## File dan urutan unggah

Pilih **satu** cara memperoleh file, unduh satu per satu atau ekstrak `LAB-TAV-V24-RECOVERY-PATCH.zip`. Semua jalur dihitung dari folder utama repository. ADD berarti tambahkan. REPLACE berarti ganti dengan berkas utuh. Angka ukuran dalam byte.

| Urutan | Jalur dari root | main | V23.1 | Byte |
|---:|---|---|---|---:|
| 1 | `css/tav-pc.css` | REPLACE | ADD | 1260 |
| 2 | `os/TAV-OS-Desktop-Engine-V1.html` | REPLACE | ADD | 1117549 |
| 3 | `js/tav-pc.js` | REPLACE | ADD | 4827 |
| 4 | `js/models.js` | REPLACE | REPLACE | 8898 |
| 5 | `js/service-station.js` | REPLACE | REPLACE | 20215 |
| 6 | `js/experience.js` | REPLACE | REPLACE | 3059 |
| 7 | `js/lab.js` | REPLACE | REPLACE | 84684 |
| 8 | `index.html` | REPLACE | REPLACE | 7873 |
| 9 | `CHANGELOG-V24.md` | ADD | ADD | 3080 |
| 10 | `QA-V24.md` | ADD | ADD | 7735 |
| 11 | `UPDATE-GUIDE-V24.md` | ADD | ADD | 6430 |

**DELETE — tidak ada yang wajib dihapus.** Tiga file Markdown opsional untuk pengoperasian situs. Delapan berkas lainnya harus dipasang bersama.

## Langkah melalui browser HP

1. Buka [repo](https://github.com/beamatav/Lab-TAVKARNAS). Simpan salinan atau buat branch cadangan dari commit saat ini. Dari menu cabang, buat branch uji bernama `pemulihan-v24` dari `main`.
2. Pastikan branch uji masih dipilih. Buka folder `css/` dan unggah satu file CSS menggunakan **Add file → Upload files**. Ulangi di `os/` untuk satu berkas HTML Desktop Engine. Di V23.1 murni, buat folder `os/` jika belum ada. Di browser GitHub, buat `os/.gitkeep` sebagai penanda folder bila diperlukan.
3. Buka `js/` dan unggah lima JS bersama-sama ke folder tersebut. Pastikan `lab.js`, `tav-pc.js` dan `experience.js` berasal dari patch yang sama. Jika HP menambah akhiran seperti ` (1)` atau `.txt`, kembalikan nama sesuai tabel.
4. Kembali ke root dan unggah `index.html` terakhir bersama tiga dokumen jika diinginkan. Jangan unggah ZIP, folder pembungkus, atau aset dari versi lain.
5. Bandingkan branch uji dengan `main`. Pastikan tidak ada perubahan pada `assets/`, `.nojekyll`, pengaturan Pages atau workflow. Kamu dapat menjalankan salinan lengkap dengan server HTTP lokal, misalnya `python3 -m http.server 8000` dari folder yang berisi `index.html`. Buka [localhost](http://localhost:8000/) untuk mencoba.
6. Bila siap dipublikasikan, gabungkan perubahan sekaligus melalui satu pull request. Ini mencegah halaman publik merujuk file yang belum terunggah. Pertahankan **Settings → Pages → Deploy from a branch → main → /(root)**. Branch uji sendiri tidak mengubah situs publik.
7. Setelah Pages selesai menerbitkan commit, buka [situs dengan alamat baru untuk pemeriksaan cache](https://beamatav.github.io/Lab-TAVKARNAS/?versi=v24-recovery-1). Cari **V24 RECOVERY** saat pemuatan. Jika masih V25, cek commit yang terbit, coba tab privat atau tunggu cache Pages diperbarui. Jangan hapus data situs karena itu dapat menghapus hasil cetak dan dokumen lokal.

## Uji di HP setelah publikasi

- Posisikan HP mendatar. Tekan **Mulai tur layar penuh**. Coba joystick, geser kamera, pintu dan remote AC.
- Melalui **Pindah lokasi**, pilih **PC siswa 01** sampai **PC siswa 06** serta **Meja guru**. Tekan **Duduk** di kiri atas, buka aplikasi, lalu gunakan **Berdiri**. Coba kembali ke PC yang sama. Simpan dokumen sebelum menutup tab.
- Di **TAV Slicer**, pilih model dan printer. Tekan **Slice Virtual → Send to Printer**. Coba jeda dan lanjut. Saat selesai, tekan **Lihat printer** lalu **Cetak 3D → Ambil hasil**. Pajang hasil untuk menyimpannya. Antrean aktif hanya bertahan selama halaman lab terbuka.
- Di **Presentation Center** pada PC guru, kirim slide ke TV. Periksa gambar dari ruangan. Kembali ke PC guru, reset TV dan cek gambar Safety Gate. Pada PC siswa hanya pratinjau lokal yang tersedia.
- Di **Robot Studio**, coba lintasan lokal 2D. Di ruangan, pilih setiap ICHIBOT dan ketuk robot untuk menjalankan demo V23.1 menuju FINISH. Kedua fungsi ini terpisah di V24.
- Uji juga meja servis, kedua printer, papan nama, jam, jendela, galon, freezer, rak sepatu, kursi, dan rak pajangan.

## Bila terjadi gangguan

Jika gagal saat pemuatan, catat pesan lengkap, nama file, tahap, dan status HTTP yang tampak. Pastikan nama file, kapitalisasi dan lokasi folder sama seperti tabel. Coba **Muat ulang**. Untuk gangguan WebGL, aktifkan akselerasi grafis dan tutup tab berat. Jika hanya desktop yang gagal, periksa `os/TAV-OS-Desktop-Engine-V1.html`, lalu tekan **Coba lagi** atau **Berdiri**. Desktop baru dimuat saat duduk.

Berkas V25 yang tersisa di main tidak dipanggil oleh situs V24. Ini berlaku untuk `js/robot-drive.js`, `js/robot-lab.js`, `js/robot-panel.js`, `js/robot-studio.js`, `css/robotics.css`, `css/robot-studio.css` dan `os/TAV-Robot-Studio-V1.html`. Robot Studio V24 ada di dalam Desktop Engine. Jangan tautkan ulang file V25 tersebut ke halaman.

## Pemulihan bila perlu

Selama masih di branch uji, cukup tinggalkan branch itu. Bila sudah digabungkan, **Revert** pada pull request akan kembali ke kondisi sebelum patch, termasuk V25 PREVIEW jika dipasang di atas main tersebut. Untuk kembali khusus ke V23.1, buat cabang pemulihan dari main, pulihkan `index.html`, `js/experience.js`, `js/lab.js`, `js/models.js`, dan `js/service-station.js` dari commit `0cd2ef20cb3e1353f967797de0aab4293545599c` dalam satu perubahan. File tambahan yang tidak dirujuk dapat dibiarkan. Periksa perbedaan dan uji sebelum menggabungkan. Tidak perlu force push.

