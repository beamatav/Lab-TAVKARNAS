# Panduan patch LAB TAV KARNAS V21

**Target** [beamatav/Lab-TAVKARNAS](https://github.com/beamatav/Lab-TAVKARNAS) · GitHub Pages · Deploy from a branch · `main` · `/(root)`

Dasar pengembangan adalah [V20 STABLE](https://github.com/beamatav/Lab-TAVKARNAS/tree/6fcb236420de8eaa3f7a989f0946411f6f0a4ad2) pada commit `6fcb236420de8eaa3f7a989f0946411f6f0a4ad2`. Periksa commit terkini sebelum mengunggah. Jika main sudah berubah, periksa perbedaan file yang akan diganti agar pekerjaan yang lebih baru tidak tertimpa.

## Upload dari HP atau PC

1. Ekstrak **Lab-TAV-V21-PATCH.zip** di perangkat atau unduh 16 file satu per satu. ZIP hanya untuk distribusi. Jangan unggah ZIP, folder pembungkus V21 atau seluruh website. Pastikan nama file tetap sama, termasuk kapitalisasi dan ekstensi. Hapus akhiran otomatis seperti (1) pada nama hasil unduhan.
2. Di GitHub, buka repo dan buat branch sementara `patch/v21-workshop` dari `main`. Pastikan branch sementara terpilih setiap kali unggah. Dengan cara ini Pages tetap memakai V20 sampai semua modul V21 siap. Catat commit V20 untuk cadangan.
3. Buka folder `js/` di branch tersebut. Pilih **Add file → Upload files** dan unggah baris 1–11 ke dalamnya. Gunakan Commit changes. Ulangi untuk baris 12 di `css/`, lalu baris 13–16 di root. Unggah `index.html` terakhir. Di HP, tampilan situs desktop dapat membantu menemukan Add file. Jika browser menambah .txt ke file JavaScript atau CSS, perbaiki namanya sebelum commit.
4. Periksa **Compare & pull request** dengan base `main`. Harus ada 5 ADD, 11 REPLACE, 0 DELETE. Tidak ada perubahan di `assets/`, `.github/` atau `.nojekyll`. Setelah diperiksa, gabungkan PR untuk menerbitkan semua perubahan bersama. Tidak perlu membuat workflow khusus atau mengubah Settings → Pages. Instruksi deployment ZIP di README V20 bersifat historis.
5. Tunggu deployment Pages bawaan selesai. Buka [situs live](https://beamatav.github.io/Lab-TAVKARNAS/). Jika masih terbaca V20, muat ulang tanpa cache atau coba tab privat. Pastikan `index.html` memanggil file dengan `?v=21`.

## Daftar file lengkap

Ukuran adalah byte sebelum kompresi. Kolom folder menunjukkan lokasi tujuan dari root repo. ADD berarti file baru dan REPLACE berarti ganti file dengan nama sama. Tidak ada file yang perlu dihapus.

| Urut | Folder GitHub | Nama file | Status | Byte | Perubahan |
| ---: | --- | --- | --- | ---: | --- |
| 1 | `js/` | `workshop-effects.js` | ADD | 6478 | Penanda target, bidik, slot dan partikel terbatas. |
| 2 | `js/` | `workshop-missions.js` | ADD | 1567 | Tujuan, progres dan keberhasilan tujuh tantangan. |
| 3 | `js/` | `service-station.js` | REPLACE | 19130 | Shader lokal, bayangan, kabel dan pemilahan bagian yang terlihat. |
| 4 | `js/` | `service-audio.js` | REPLACE | 4683 | Volume, suasana, suara aksi dan panning stereo. |
| 5 | `js/` | `service-power.js` | REPLACE | 679 | Status daya virtual OFFLINE sampai ACTIVE. |
| 6 | `js/` | `service-cables.js` | REPLACE | 7103 | Sakelar 3D khusus terminal meja servis. |
| 7 | `js/` | `service-motion.js` | REPLACE | 9087 | Transformasi alat, pegangan, lengkung kabel dan titik parkir. |
| 8 | `js/` | `service-camera.js` | REPLACE | 8176 | Kamera duduk, makro, fokus, bidik dan kalkulasi pandangan. |
| 9 | `js/` | `service-minigame.js` | REPLACE | 11591 | Status komponen, riwayat, stok dan penempatan. |
| 10 | `js/` | `service-interaction.js` | REPLACE | 23211 | Kontrol, menu, HUD dan siklus sesi workshop. |
| 11 | `js/` | `lab.js` | REPLACE | 73431 | Posisi kembali saat berdiri dan optimasi kamera makro. |
| 12 | `css/` | `service-station.css` | REPLACE | 9797 | Tata letak HUD landscape dan menu sentuh. |
| 13 | `/(root)` | `CHANGELOG-V21.md` | ADD | 4885 | Rangkuman perubahan dan cara bermain. |
| 14 | `/(root)` | `QA-V21.md` | ADD | 7675 | Hasil pengujian dan batas verifikasi. |
| 15 | `/(root)` | `UPDATE-GUIDE-V21.md` | ADD | 5364 | Panduan unggah dan pemulihan versi. |
| 16 | `/(root)` | `index.html` | REPLACE | 3877 | Judul V21, tombol duduk dan pemanggilan modul dengan penanda cache V21. |

## Cek setelah terbit

- Putar HP ke landscape. Pilih **Meja Servis → Duduk / Mulai servis**. Pastikan joystick tersembunyi, swipe mengubah arah pandang dan cubit memperbesar. Periksa mode bebas dan menu bendera. Lihat [cara bermain](CHANGELOG-V21.md).
- Coba status terminal, puzzle QUICK dan 936, pinset, penyimpanan di alas, isi ulang gulungan, tutup tempat sampah, Undo dan Reset Workshop. Tekan Berdiri. Pastikan arah pandang serta kontrol eksplorasi kembali.
- Cek kedua printer, kedua robot, remote AC, pintu, TV dan papan nama lab. Pastikan tidak ada 404. Periksa [batas pengujian](QA-V21.md) terutama pada perangkat Android asli.

## Rollback ke V20

Jika patch belum digabungkan, tutup PR dan biarkan main tetap di V20. Jika sudah digabungkan, buka PR yang digabung dan pilih **Revert**. Tinjau PR pemulihan lalu gabungkan. Jika tombol Revert tidak tersedia, buat branch pemulihan dari main, ambil 11 file REPLACE dari tautan commit V20 di atas dan pulihkan sesuai jalurnya. Hapus hanya lima file ADD V21 dari branch pemulihan setelah memastikan tidak ada versi berikutnya yang memerlukannya. Tinjau dan gabungkan PR pemulihan. Pertahankan seluruh aset serta perubahan lain yang tidak berkaitan. Jangan force push. Tunggu publikasi otomatis, lalu periksa judul V20 dan jalankan uji navigasi.
