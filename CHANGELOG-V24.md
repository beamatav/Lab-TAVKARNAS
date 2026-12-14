# LAB TAV KARNAS V24 Recovery

Kandidat pemulihan untuk uji pengguna. Pengembangan V25 dihentikan. Situs publik tidak diubah.

## Acuan

- Fondasi ruang 3D dan perilaku permainan berasal dari [V23.1 · 0cd2ef2](https://github.com/beamatav/Lab-TAVKARNAS/tree/0cd2ef20cb3e1353f967797de0aab4293545599c).
- Patch ditujukan untuk [main · f41fe8f](https://github.com/beamatav/Lab-TAVKARNAS/tree/f41fe8f29d3005442252e9e7a8db0405c3ac40e9). Seluruh perubahan V25 terhadap V23.1 disimpan terpisah di `LAB-TAV-V25-BACKUP.zip`.
- Delapan file situs diganti pada main. Tiga dokumen ditambahkan. Tidak ada penghapusan atau perubahan pada 50 file di `assets/`. Jalur, posisi objek dan kualitas model lama dipertahankan.

## Pemuatan dan pemulihan

- `index.html` memantau kegagalan sejak sebelum modul lab berjalan. Jika skrip atau stylesheet tidak ditemukan, atau skrip gagal dijalankan, halaman dapat menampilkan pesan dan tombol **Muat ulang**.
- `js/experience.js`, `js/models.js`, `js/service-station.js` dan `js/lab.js` melaporkan tahap pemuatan, aset bermasalah serta status HTTP jika tersedia. Unduhan melalui pembaca aset memiliki batas 55 detik. Pengawas halaman memberi peringatan jika tahap pemuatan tidak maju selama 60 detik.
- Pemeriksaan mencakup WebGL, ukuran tekstur yang didukung GPU, kegagalan shader, tekstur utama, tekstur Kingroon dan putusnya konteks grafis. Nama berkas animasi biner yang gagal kini dapat dibedakan dari berkas JSON.
- File situs yang berubah dipanggil dengan penanda cache `24r1`. Semua rujukan ke simulator tambahan V25 dikeluarkan dari halaman V24.

## TAV OS

- Pilih **PC siswa 01–06** atau **Meja guru** lewat **Pindah lokasi**, atau dekati meja. Tekan **Duduk** untuk membuka desktop dan **Berdiri** untuk kembali. Tombol Duduk dipindah agar tidak tertutup tombol cetak pada layar mendatar.
- `js/tav-pc.js` dan `css/tav-pc.css` menangani akses ke tujuh komputer. Setiap meja membuka tampilan sendiri saat pertama diduduki. Jendela yang dibuka tetap ada selama tab lab aktif. Penyimpanan lokal browser dapat dipakai bersama antarmeja. Simpan pekerjaan sebelum menutup tab.
- `os/TAV-OS-Desktop-Engine-V1.html` memuat sepuluh aplikasi. Jika desktop gagal dimuat, pemain bisa mencoba lagi atau kembali ke lab. Halaman awal tidak menunggu unduhan desktop.
- TAV Slicer meneruskan pekerjaan ke antrean Creality dan Kingroon milik lab. Semua PC bisa melihat statusnya. Tersedia tiga model, ukuran 80%, 100% dan 112%, nama ganci hingga 12 karakter, jeda, lanjut, batal, dan perpindahan ke printer untuk mengambil hasil. Rotasi di Slicer mengatur pratinjau. Pajang cetakan di rak agar tersimpan.
- Presentation Center di meja guru mengirim slide ke area gambar TV dan menerima konfirmasi dari lab. Reset memulihkan Safety Gate. PC siswa hanya menampilkan pratinjau.
- Robot Studio menjalankan simulasi 2D lokal. Kedua robot fisik virtual di ruangan tetap menggunakan demo sentuh sampai FINISH dari V23.1. Kontrol sensor tambahan V25 tidak dimuat.

Baca [panduan unggah](UPDATE-GUIDE-V24.md) dan [laporan pengujian](QA-V24.md) sebelum memasang patch.
