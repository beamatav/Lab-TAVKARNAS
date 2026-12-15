# Panduan unggah V25 PLAYABLE PREVIEW

Gunakan **LAB-TAV-V25-PLAYABLE-PATCH.zip** untuk [beamatav/Lab-TAVKARNAS](https://github.com/beamatav/Lab-TAVKARNAS). Acuannya [V24 Recovery · 2889418c25536a613ca254af4e1f18f7463ae4d4](https://github.com/beamatav/Lab-TAVKARNAS/tree/2889418c25536a613ca254af4e1f18f7463ae4d4), yang sudah diuji pemilik di HP. Hindari mencampur berkas dari V25 Preview terdahulu. Salinan arsip lama bisa memiliki nama mirip.

## Unggah dari HP

1. Simpan salinan V24 atau buat branch cadangan dari commit acuan. Periksa SHA terakhir di main. Jika sudah berbeda, bandingkan kesebelas file situs di bawah sebelum mengganti apa pun.
2. Pilih salah satu cara unduh. Ekstrak ZIP patch, atau unduh berkas individual. Jika HP menambahkan `(1)` atau `.txt`, perbaiki namanya. Semua jalur di tabel dihitung dari root repository.
3. Di GitHub, buat branch **uji-v25-playable** dari main. Pastikan branch uji yang dipilih pada setiap unggahan. Buka folder tujuan, lalu pilih **Add file → Upload files**. Dahulukan CSS, empat JS robot, dan dua berkas OS. Ganti `js/tav-pc.js`, lalu `js/lab.js`. Terakhir unggah `index.html` ke root.
4. Tambahkan empat berkas pendamping ke root. Jangan mengunggah ZIP, salinan alias, folder pembungkus, bukti pengujian atau aset lama.
5. Periksa perbandingan branch. Harus ada 11 penggantian dan 4 penambahan. Tidak perlu menghapus file. Pastikan tidak ada perubahan di `assets/`, `.nojekyll`, workflow atau konfigurasi Pages. File dokumentasi V25 lama di repo adalah arsip. Untuk versi ini gunakan dokumen berakhiran `-V25-PLAYABLE`.
6. Untuk pengujian sebelum publikasi, ambil salinan lengkap cabang uji, tempatkan sebagai folder `Lab-TAVKARNAS` dan jalankan `python3 -m http.server 3425` dari folder induk. Buka [server lokal](http://localhost:3425/Lab-TAVKARNAS/). Browser memerlukan HTTP atau HTTPS untuk modul dan aset.
7. Setelah pemeriksaan dan persetujuan pemilik, gunakan satu pull request ke main untuk memasang semua berkas sekaligus. Pertahankan **Settings → Pages → Deploy from a branch → main → /(root)**. Cabang uji tidak mengubah situs publik.

## Berkas pengganti lengkap

| Urutan | Tindakan | Jalur dari root | Byte |
|---:|---|---|---:|
| 1 | REPLACE | `css/robotics.css` | 6838 |
| 2 | REPLACE | `css/robot-studio.css` | 4954 |
| 3 | REPLACE | `js/robot-drive.js` | 10385 |
| 4 | REPLACE | `js/robot-panel.js` | 6599 |
| 5 | REPLACE | `js/robot-lab.js` | 8112 |
| 6 | REPLACE | `js/robot-studio.js` | 5358 |
| 7 | REPLACE | `os/TAV-Robot-Studio-V1.html` | 23143 |
| 8 | REPLACE | `os/TAV-OS-Desktop-Engine-V1.html` | 1120630 |
| 9 | REPLACE | `js/tav-pc.js` | 6617 |
| 10 | REPLACE | `js/lab.js` | 89440 |
| 11 | REPLACE | `index.html` | 7941 |

## Berkas baru

| Tindakan | Jalur dari root | Isi |
|---|---|---|
| ADD | `CHANGELOG-V25-PLAYABLE.md` | Perubahan dan batas fitur |
| ADD | `QA-V25-PLAYABLE.md` | Pengujian dan keterbatasan |
| ADD | `UPDATE-GUIDE-V25-PLAYABLE.md` | Panduan ini |
| ADD | `MANIFEST-V25-PLAYABLE.tsv` | Ukuran dan SHA-256 tiap berkas situs dan dokumen, SHA dasar, hash lama |

**DELETE** — tidak ada. Manifest tidak mencantumkan hash dirinya sendiri. Pemeriksaan CRC ZIP meliputi seluruh berkas. Ukuran dan hash manifest serta ZIP disertakan dalam ringkasan verifikasi terpisah.

## Uji setelah Pages memublikasikan perubahan

- Buka [halaman V25](https://beamatav.github.io/Lab-TAVKARNAS/?versi=25p1) dalam tab baru. Pastikan judul memuat **V25 PLAYABLE PREVIEW**. Jika versi lama muncul, cek commit yang diterbitkan dan coba tab privat. Pertahankan data situs agar hasil cetak dan dokumen lokal tetap tersimpan.
- Di HP, posisikan mendatar dan masuk ke layar penuh. Coba joystick dan geser kamera bersamaan. Pilih **Pindah lokasi → Robotics Lab** atau ketuk salah satu robot. Ketuk **Duo** untuk menjalankan keduanya dari START. Pilih Merah atau Biru untuk melihat data dan mengendalikan robot yang dipilih.
- **Auto** memakai lima sensor virtual. Pilih **Mulai → Jeda → Lanjut**. Coba **Setel** untuk kecepatan, respons dan jangkauan. Saat kehilangan garis, kembalikan secara Manual atau tekan **Reset**. **Setel → Reset semua** memulihkan kedua robot dan setelannya.
- **Manual** memakai tombol arah yang ditahan, WASD atau tombol panah. Lepas untuk berhenti. Coba **Stop semua**. Gunakan Observer, Top Down, Follow, Inspection, lalu geser untuk mengorbit, cubit atau gulir untuk zoom. Tombol ⟲ memusatkan kamera. Keluar atau Esc mengembalikan pandangan semula.
- Pilih **PC siswa 03 → Duduk → Robot Studio**. Tunggu **Lab 3D Terhubung**. Mulai Auto, **Berdiri**, lihat robot bergerak di ruang 3D, lalu kembali dari PC lain untuk menjeda. Auto terus berjalan selama lab aktif. Manual berhenti jika ditinggal. Peta Studio menampilkan dua robot dari sesi lab pada tab browser yang sama.
- **Latihan 2D** bersifat terpisah. Coba Oval, Technical dan S-Bend. Pilih Custom, kosongkan atau ubah lintasan, tambahkan 3–60 titik, lalu **Selesai edit → Run**. Coba Undo saat mengedit, Save, Load, Export dan Import JSON. Di layar pendek, gulir panel kanan untuk mengakses penyimpanan.
- Uji juga PC lainnya, kedua printer lewat TAV Slicer, ambil hasil, simpan ke rak, kirim slide PC guru ke TV lalu reset Safety Gate. Coba remote AC, pintu, freezer, dispenser, jendela, dan meja servis.

## Pemulihan

Jika hanya modul robot gagal, catat nama file dan tekan **Coba lagi**. Lab dan inspeksi V24 tetap dapat digunakan. Jika Studio tidak terhubung, gunakan latihan 2D atau tutup dan buka kembali Studio sesudah layanan lab pulih. Bila desktop gagal, gunakan **Coba lagi** atau **Berdiri**. Bila aset inti gagal, periksa pesan, lokasi berkas, kapitalisasi dan koneksi sebelum memilih **Muat ulang**.

Untuk membatalkan sebelum publikasi, tinggalkan cabang uji. Setelah publikasi, gunakan **Revert** pada PR yang sama melalui cabang baru, atau pulihkan 11 file pengganti dari [commit V24 Recovery](https://github.com/beamatav/Lab-TAVKARNAS/tree/2889418c25536a613ca254af4e1f18f7463ae4d4) dan hapus hanya empat file pendamping baru jika menginginkan salinan identik. Periksa perubahan lain yang datang belakangan dan uji V24 kembali sebelum menyetujui penggabungan. Tidak perlu force push.
