# Pembaruan manual V25 ke V26 Preview

## Sebelum mengunggah

1. Pastikan repositori `beamatav/Lab-TAVKARNAS` masih berbasis `0155b2c71018b632e2006d550dff59d8fdab53b7`. Jika ada perubahan baru, bandingkan enam file REPLACE dengan salinan terbaru sebelum menggabungkan. Simpan salinan V25 yang berfungsi.
2. Ekstrak **LAB-TAV-V26-PLAYABLE-PATCH.zip**. Periksa daftar persis dalam [README-V26.md](README-V26.md) dan tinjau [QA-V26.md](QA-V26.md). Folder unduhan individual `files/` memiliki isi yang sama dengan ZIP. Gunakan isi folder itu langsung di root repositori.
3. Rekomendasi pengujian lokal dengan Python 3 — salin V25 ke folder uji, timpa dengan isi patch dan jalankan `python -m http.server 3100` dari root hasil gabungan. Buka `http://localhost:3100/`. Protokol HTTP diperlukan untuk pemuatan modul dan aset.

## Urutan unggah oleh pemilik

Utamakan satu perubahan lengkap yang ditinjau oleh pemilik. Bila mengunggah bertahap dari HP, pertahankan struktur folder dan kapitalisasi nama. File individual pada tautan unduhan perlu disimpan dengan nama aslinya.

1. Tambahkan `assets/data/electronics/`, `assets/models/electronics/` dan subfolder `Individual/`. Total 6 JSON dan 28 GLB.
2. Tambahkan `css/hud.css`, `css/electronics.css` dan `js/electronics.js`. Unggah empat dokumen V26 Markdown.
3. Ganti `js/models.js`, `os/TAV-OS-Desktop-Engine-V1.html`, `js/tav-pc.js`, `js/robot-lab.js` dan `js/lab.js`. Bila mengunggah bertahap, lakukan langkah 3 dan 4 bersamaan bila memungkinkan agar pengunjung tidak menerima campuran kode.
4. Ganti `index.html` terakhir. Pastikan referensi kode yang berubah memakai `26p1`. Protokol robot tetap `25p1`. Desktop tetap release 24.
5. Tidak ada DELETE. Pertahankan file V25 lain, konfigurasi GitHub Pages, workflow dan semua data browser. Hindari mengunggah ZIP, folder pembungkus, screenshot, referensi, katalog gabungan, atau materi masukan Personal ke root situs.

## Verifikasi setelah publikasi oleh pemilik

- Buka `https://beamatav.github.io/Lab-TAVKARNAS/` di tab baru dan periksa judul V26. Jika cache tertinggal, coba tab privat atau muat ulang paksa. Jangan hapus data situs.
- Uji masuk dan keluar dari Electronics Lab, contoh Pulsa, kabinet, simpan dan buka proyek. Jika alat gagal dimuat, periksa nama file dan huruf besar kecil lalu pilih **Coba lagi**. Untuk satu komponen gunakan **Proyek → Muat ulang komponen**.
- Pada HP Android, ikuti daftar pemeriksaan di QA. Pastikan status cetak tidak dapat diseleksi ketika ditekan lama, kontrol tidak bertumpuk, kedua printer masih bekerja, dan salin–tempel editor dapat dipakai.
- Catat SHA sesudah unggah dan hasil uji perangkat. V25 tetap versi yang disetujui sampai pemilik mengonfirmasi V26 aman.

## Pemulihan

Pulihkan keenam file REPLACE dari snapshot V25 dalam satu perubahan bila memungkinkan. Jika harus bertahap, kembalikan `index.html` V25 dan seluruh dependensi lamanya segera. File ADD dapat dibiarkan sementara karena V25 tidak memuatnya. Hapus hanya file yang pasti ditambahkan patch ini bila pemilik memerlukan pemulihan isi repositori secara persis. Jangan hapus data pengguna. Uji ulang boot dan kursi PC04 pada V25.
