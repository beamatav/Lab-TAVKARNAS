# Panduan pembaruan LAB TAV KARNAS V28

**Playable Preview / RC · V28-28p1 · 6 ADD · 12 REPLACE · 0 DELETE**

Fondasi yang diuji ialah `main` pada [commit V27 cdf730eb](https://github.com/beamatav/Lab-TAVKARNAS/tree/cdf730eb5ab91964695c3f36c825f6769773c004) dengan SHA lengkap `cdf730eb5ab91964695c3f36c825f6769773c004`. Git tree `ed0b06a09533027cd7d1d6bdc2014cb343ada153`. Simpan salinan titik ini dan catat perubahan lokal yang lebih baru sebelum mengganti file. Patch ditujukan untuk V27 lengkap.

## 1 · Periksa fondasi

- Di repositori `beamatav/Lab-TAVKARNAS`, buka folder `js` dan pastikan `environment-parts.js` ada, huruf kecil persis. Pada V27 ukurannya 13.033 byte dan SHA-256 `4ceaf22c6507b89fc860346b8e3fefcadf5fc62bc9256887db191cd2a00361eb`. File ini tetap diperlukan dan tidak berubah.
- Periksa `os/TAV-Environment-Center-V1.html`, kedelapan GLB lingkungan, model V26, `assets/runtime`, `assets/textures`, `js/experience.js` dan `.nojekyll`. Manifest mencantumkan seluruh dependensi yang diwarisi dari V27. Jika ada yang hilang, pulihkan hanya path tersebut dari commit di atas. Tidak ada GLB baru.
- Jika halaman situs saat ini lebih baru dari fondasi, bandingkan isi file yang berstatus REPLACE dengan `baseSha256`. Pertahankan perubahan lokal yang belum masuk patch.

## 2 · Unggah dari HP

1. Ekstrak `LAB-TAV-V28-IMMERSIVE-INTERACTION-PATCH.zip` di aplikasi File. Folder `js`, `css`, `os` dan `index.html` langsung terlihat di tingkat pertama. `files/` hanya dipakai sebagai pengelompokan tautan unduhan individual. Jangan membuat folder tersebut di root situs.
2. Jika memilih GitHub, gunakan cabang uji dari salinan V27 yang lengkap. Masuk ke folder tujuan sebelum memilih **Add file → Upload files**. Gunakan tampilan desktop di browser HP bila menu tersembunyi. Pastikan nama tetap sama persis, tanpa tambahan `(1)`, `.txt`, atau perubahan kapitalisasi.
3. Ikuti tabel dari atas ke bawah. Unggah file 01–06 dahulu. Berikutnya ganti file 07–17 di folder yang benar. **Ganti `index.html` paling akhir** di root. Jangan mengunggah ZIP mentah, bukti pengujian, prompt, atau folder pembungkus proyek. Panduan dan manifest boleh tetap di HP.
4. Cocokkan 18 path dengan `V28-PATCH-MANIFEST.json`. Kolom terakhir tabel hanya 12 digit awal untuk pencocokan cepat. Untuk pemeriksaan pasti, bandingkan SHA-256 lengkap file yang diunduh dari tampilan Raw atau dari salinan cabang yang diekstrak. Jangan hapus file lain.
5. Uji cabang sebelum rilis. Jika semua file cocok dan pemilik menyetujui, terapkan dalam satu perubahan terpadu ke `main`. GitHub Pages tetap memakai `main` dan `/(root)`. Periksa status deployment yang terkait dengan commit baru sampai berhasil. Paket ini tidak mengubah pengaturan Pages atau workflow.

|Urutan|Aksi|Path dari root|Byte|Awal SHA-256|
|---:|---|---|---:|---|
|01|ADD|`css/interaction.css`|1,883|`312c04220277`|
|02|ADD|`js/interaction-core.js`|4,190|`b759bf529204`|
|03|ADD|`js/station-screens.js`|6,081|`3e3c38fb7c4c`|
|04|ADD|`js/desk-drawers.js`|5,286|`74387d57e3d1`|
|05|ADD|`js/cold-storage.js`|9,057|`51a8fc0ebc3e`|
|06|ADD|`js/interaction-world.js`|13,090|`7548c8193cfc`|
|07|REPLACE|`js/models.js`|11,811|`12863cd34d56`|
|08|REPLACE|`js/environment-render.js`|16,956|`48a004c2998d`|
|09|REPLACE|`js/environment-state.js`|8,903|`9d5ead747255`|
|10|REPLACE|`js/environment-view.js`|10,698|`ed045af6c72e`|
|11|REPLACE|`js/environment-utilities.js`|17,384|`8d8cd34b4ed7`|
|12|REPLACE|`js/environment-world.js`|13,915|`4ee2de298948`|
|13|REPLACE|`js/service-camera.js`|8,231|`9d021366e5ac`|
|14|REPLACE|`js/electronics.js`|32,404|`f62baf0ab523`|
|15|REPLACE|`os/TAV-OS-Desktop-Engine-V1.html`|1,127,303|`40d7d2bab1ef`|
|16|REPLACE|`js/tav-pc.js`|9,346|`8c4701918808`|
|17|REPLACE|`js/lab.js`|106,977|`d6fb24281106`|
|18|REPLACE|`index.html`|8,076|`9014111f8319`|

## 3 · Periksa hasil

Buka [situs dengan parameter V28](https://beamatav.github.io/Lab-TAVKARNAS/?v=28) **sesudah** deployment berhasil. Parameter ini menyegarkan URL utama. Periksa juga permintaan internal yang berubah memakai `?v=28p1`. Modul anak memakai versi yang diteruskan induk, termasuk `environment-parts.js`. Desktop membawa tambahan `&pc=pc1`, `&pc=guru`, dan seterusnya. File V22–V27 yang tidak berubah boleh mempertahankan versi lamanya.

1. Buka di Chrome dalam posisi landscape, masuk ke lab, dan tunggu tampilan ruangan lengkap. Coba lagi dengan cache hangat. Jangan menjalankan `file://`.
2. Ketuk kursi PC 01, layar, dan Notepad. Ketik teks. Kembali ke kursi lalu berdiri. Teks harus tetap tampak. Coba juga PC guru, dua kabinet, dan sakelar.
3. Angkat kisi, buka daun jendela, ambil gelas lalu isi dengan tuas hijau. Coba meletakkan dua botol di freezer. Aktifkan kedua mode grafik dan ulangi interaksi. Periksa kembali meja servis, Electronics Lab, robot, printer, dan Environment Center.
4. Bila versi campur muncul, periksa status Pages dan nama file yang dilaporkan. Gunakan tab baru atau muat ulang setelah perbaikan. Tidak perlu menghapus seluruh data browser.

## 4 · Pemulihan terarah

|Gejala|Tindakan|
|---|---|
|Pesan `Coba lagi V27`|Periksa `js/environment-world.js`, `js/environment-parts.js`, `js/environment-state.js`, `js/environment-render.js`, `css/environment.css` dan URL GLB yang disebut. Pulihkan path yang gagal, lalu ketuk tombol coba lagi.|
|Pesan `Coba lagi V28`|Periksa 01–06, versi modul turunan, dan file yang disebut. V27 tetap dapat dijalankan selama file dasar lengkap. Kode versi lama yang telanjur dimuat sebagai skrip utama perlu pemuatan ulang setelah diperbaiki.|
|Desktop gagal|Periksa berkas nomor 15–16 dan path Environment Center. URL harus mengembalikan HTML desktop yang benar.|
|Layar pemulihan WebGL|Tutup tab berat, ketuk **Muat ulang**, lalu coba Ringan. Untuk kegagalan peta bayangan saja, pilih Ringan dan kembali ke HD untuk mencoba lagi.|
|HTTP 404, MIME salah, atau isi tidak cocok|Periksa kapitalisasi, direktori tujuan dan isi respons. File JavaScript yang berisi halaman HTML menandakan rute keliru. Ambil kembali hanya file yang tidak cocok.|

## 5 · Kembali ke V27

Jika V28 dipasang lewat satu merge, buat revert atas perubahan V28 pada cabang pemulihan dan periksa diff. Jika dilakukan manual, pulihkan 12 REPLACE dari snapshot V27, termasuk `index.html`, dan keluarkan hanya enam ADD V28 setelah referensinya tidak dipakai. Lebih aman menerapkan pemulihan lengkap sekaligus. Jangan gunakan force push. Pertahankan delapan GLB V27 dan `js/environment-parts.js`.

V27 mengabaikan kunci baru `tav.v28.seats`, `tav.v28.cold`, serta `tav.v28.<pc>.*`. Dokumen V27 lama tetap ada. Draf V28 per PC tidak otomatis terbaca pada V27. Ekspor pekerjaan penting dari aplikasinya sebelum kembali. Kualitas, kondisi lingkungan dan proyek Electronics memakai mekanisme kompatibel sebelumnya. Jangan hapus penyimpanan situs. Setelah pemulihan, buka URL V27 dengan parameter baru dan periksa ulang koneksi antar-modul.

## Batas distribusi

Tidak ada push, merge, penerbitan Pages, atau pengubahan remote oleh pelaksana. Pengujian perangkat nyata dan keputusan rilis stabil tetap pada pemilik.
