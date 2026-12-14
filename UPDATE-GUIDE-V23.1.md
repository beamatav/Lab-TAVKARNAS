# Panduan upload LAB TAV KARNAS V23.1

**Cek versi sebelum mengunggah.** Jika V23 sudah terpasang, ganti empat file situs di bawah. Jika masih V22, gabungkan dua patch di HP atau PC terlebih dahulu.

Saat pemeriksaan, [main](https://github.com/beamatav/Lab-TAVKARNAS/tree/main) berada di [0906f033dd788302b0338e9eae2b0c777bd758f1](https://github.com/beamatav/Lab-TAVKARNAS/tree/0906f033dd788302b0338e9eae2b0c777bd758f1). Halaman [Lab TAV KARNAS](https://beamatav.github.io/Lab-TAVKARNAS/) masih menampilkan V22. Simpan salinan versi yang sedang digunakan sebelum mengunggah.

## Jika sudah V23

Ekstrak `Lab-TAV-V23.1-PATCH.zip` ke folder kosong atau unduh masing-masing file secara terpisah. Gunakan nama persis dalam tabel. Hapus akhiran seperti ` (1)` yang kadang ditambahkan aplikasi unduhan. Semua jalur dihitung dari root repositori.

| Urutan | Tindakan dari V23 | Jalur | Byte |
|---:|---|---|---:|
| 1 | REPLACE | `js/environment-view.js` | 9825 |
| 2 | REPLACE | `js/environment-utilities.js` | 16307 |
| 3 | REPLACE | `js/lab.js` | 79776 |
| 4 | REPLACE | `index.html` | 4763 |
| 5 | ADD | `CHANGELOG-V23.1.md` | 3025 |
| 6 | ADD | `QA-V23.1.md` | 5411 |
| 7 | ADD | `UPDATE-GUIDE-V23.1.md` | 5291 |

**DELETE nihil.** Tiga dokumen Markdown boleh disimpan di perangkat saja. Keempat file situs harus berasal dari revisi yang sama. Tidak perlu mengunggah ulang GLB, audio, CSS, atau tekstur V23.

## Jika masih V22

1. Ekstrak `Lab-TAV-V23-PATCH.zip` ke folder kerja sementara. Pastikan `index.html` sejajar dengan folder `js`, `assets`, dan `css`.
2. Ekstrak `Lab-TAV-V23.1-PATCH.zip` ke folder kerja **yang sama**. Pilih gabung folder dan timpa empat file bernama sama. Periksa judul di `index.html` memuat V23.1. Jangan hapus isi folder lain di repo.
3. Unggah 14 file situs hasil penggabungan dalam urutan tabel berikut. Gunakan empat file situs versi 23.1 dari tabel pertama dan sepuluh file situs sisanya dari patch V23. Dokumen Markdown opsional.

| Urutan | Tindakan dari V22 | Jalur | Byte | Sumber |
|---:|---|---|---:|---|
| 1 | ADD | `assets/models/environment/Adidas_Handball_Spezial_Midnight_V23_V3_Master.glb` | 4948656 | V23 |
| 2 | ADD | `assets/models/environment/Dispenser_Miyako_WD289HC_V23.glb` | 401028 | V23 |
| 3 | ADD | `assets/models/environment/Freezer_MODENA_Professional_V23.glb` | 276572 | V23 |
| 4 | ADD | `assets/models/environment/Galon_Air_19L_Transparan_V23_Transmission.glb` | 115372 | V23 |
| 5 | ADD | `assets/models/environment/Kursi_Bulat_Charcoal_V23.glb` | 411868 | V23 |
| 6 | ADD | `assets/models/environment/Rak_Sepatu_Industrial_XL_V23.glb` | 375996 | V23 |
| 7 | ADD | `css/utilities.css` | 1962 | V23 |
| 8 | ADD | `js/window-interaction.js` | 2544 | V23 |
| 9 | ADD | `js/environment-view.js` | 9825 | V23.1 |
| 10 | ADD | `js/environment-utilities.js` | 16307 | V23.1 |
| 11 | REPLACE | `js/service-station.js` | 20299 | V23 |
| 12 | REPLACE | `js/remote.js` | 4958 | V23 |
| 13 | REPLACE | `js/lab.js` | 79776 | V23.1 |
| 14 | REPLACE | `index.html` | 4763 | V23.1 |

## Upload dari browser HP atau PC

1. Buka repo dan buat cabang kerja dari `main`, misalnya `revisi-v23-1`. Di setiap folder tujuan pilih **Add file → Upload files**. Jika folder `assets/models/environment/` belum tersedia, buat lewat **Add file → Create new file** dengan nama `assets/models/environment/.gitkeep` pada cabang kerja, lalu hapus penanda sementara tersebut setelah keenam GLB terunggah. Dari PC, menyeret folder dengan struktur lengkap juga bisa dilakukan.
2. Unggah isi tiap folder ke folder tujuan yang sama. Simpan `index.html` di root paling akhir. Pastikan tidak ada folder tambahan seperti `Lab-TAV-V23.1-PATCH/js/`. Jangan unggah ZIP mentah atau gambar pratinjau ke repo.
3. Cek daftar perubahan dan gabungkan seluruh perubahan dalam satu pull request ke `main` saat siap. Dengan begitu halaman tidak memuat campuran skrip dari dua versi selama upload. Pertahankan **Settings → Pages → Deploy from a branch → main → /(root)** dan `.nojekyll`. Tidak ada workflow tambahan.

## Periksa hasil setelah publikasi

- Buka situs dalam tab privat atau muat ulang tanpa cache. Pastikan layar masuk menampilkan V23.1. Tiga skrip pada tabel pertama memakai `?v=23.1`.
- Pilih **Meja komputer** dan lihat kedua sisi ruangan. Ada tiga kursi di setiap baris. Pilih **Meja Servis**, coba **Duduk / Mulai servis**, lalu keluar dan berjalan mengitari kursi.
- Buka **Freezer & dispenser**. Periksa ukuran terhadap meja, buka dan tutup freezer, lalu coba **Keran dispenser**. Pilih gelas, isi dan reset.
- Buka **Rak sepatu & jendela**. Hitung 8 pasang, buka dan tutup jendela, lalu coba akses pintu. Pastikan jam terlihat dari lokasi **Jam dinding KARNAS**.
- Cek remote AC, kedua printer, koleksi cetak dan robot. Jika pemuatan gagal, periksa nama dan huruf besar kecil jalur file serta pastikan enam GLB V23 tersedia.

## Rollback

Untuk kembali ke V23 dari instalasi V23, pulihkan empat file situs dari patch V23 dalam satu perubahan. Untuk kembali ke V22 sesudah pembaruan gabungan, gunakan **Revert** pada pull request gabungan atau pulihkan file yang terdampak dari commit pembanding di atas. Jika ada perubahan lain setelahnya, periksa konflik sebelum penggabungan. Pertahankan data situs di browser agar koleksi cetak tetap tersimpan.

