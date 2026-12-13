# LAB TAV KARNAS V20 — INTERACTIVE SERVICE STATION & VIRTUAL POWER SYSTEM

Versi ini dikembangkan dari arsip V19 STABLE. Seluruh aset tersedia secara lokal. Gunakan browser dengan WebGL dan server HTTP. Pada HP, putar layar ke posisi mendatar.

## Cara bermain

1. Pilih **Pindah lokasi → Meja Servis → Mulai servis**. Untuk langsung melihat detail, pilih **Inspeksi meja**.
2. Ketuk objek 3D atau gunakan daftar di kiri bawah. Ubah kamera di kanan bawah. Geser untuk mengitari objek, cubit atau gulir roda mouse untuk zoom. Untuk memutar PCB, gulungan atau pinset, pilih **Ambil** dan **Inspeksi**, lalu geser.
3. Pilih **Terminal → Pasang steker → Siaga**. Pilih salah satu perangkat lalu **Aktifkan** untuk melihat indikator permainan. **Kenop** hanya menggerakkan model. Semua status dan gerakan bersifat fiktif.
4. Pilih **Token PCB**. Pilih salah satu token di bagian bawah dan ketuk nomor yang menunjuk komponen dengan bentuk yang sesuai. Ketuk nomor sebelum memilih token untuk mendapatkan petunjuk. Coba ambil pinset sebelum memulai agar lengannya ikut bergerak.
5. Setelah empat token cocok, pilih **Lanjut**, buka tutup tempat sampah dan pilih **Buang token**. Kelima tanda kemajuan mencatat empat pasangan komponen dan satu token daur ulang.
6. Tombol panah melingkar mengulang seluruh aktivitas. Ikon speaker mengatur volume dan bisu. **Keluar** mengembalikan kontrol ruangan. Di PC, Esc menutup panel atau inspeksi lalu keluar dari mode servis. Progres berlaku selama halaman terbuka.

## GitHub Pages

Arsip memiliki index.html di tingkat teratas. Tambahkan Lab-TAV-V20.zip ke direktori utama repositori menggunakan Git atau GitHub Desktop. Pertahankan cadangan versi sebelumnya. Pada workflow .github/workflows/pages.yml di repositori, gunakan perintah ekstraksi berikut di langkah Extract website.

    unzip -q Lab-TAV-V20.zip -d site
    test -f site/index.html

Periksa GitHub Actions setelah push ke main. Untuk server statis biasa, ekstrak semua file tanpa mengubah struktur direktori. Untuk lokal, jalankan `python3 -m http.server 8000` dari direktori hasil ekstraksi, lalu buka http://localhost:8000/.

Baca [perubahan V20](CHANGELOG-V20.md) dan [laporan pengujian](QA-V20.md).
