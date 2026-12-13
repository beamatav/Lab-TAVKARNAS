# LAB TAV KARNAS V22 — ADVANCED 3D PRINTING SIMULATOR

Patch atas [V21 STABLE](https://github.com/beamatav/Lab-TAVKARNAS/tree/00e01a9bb884d7f4c1cd3d4938ffb8dffb96a224). Tidak ada penghapusan file atau perubahan deployment.

## Cara bermain

1. Pilih **Pindah lokasi → Printer 3D** atau salah satu printer melalui menu inspeksi. Tekan **Cetak 3D**. Demo lama tetap tersedia dari LCD Kingroon dan kenop Creality saat printer bersangkutan kosong.
2. Pilih printer di kanan atas. Dalam **KARNAS Virtual Slicer**, pilih Logo TAV, Logo KARNAS atau Ganci Nama. Seret model untuk memutar, cubit atau gunakan roda mouse untuk zoom. Tombol panah melingkar mengatur ulang tampilan. Geser **Lapisan** untuk melihat perubahan geometri sebelum mencetak.
3. Pilih ukuran dan durasi permainan. Logo memakai warna asli secara default. Custom mewarnai bagian merah TAV atau biru KARNAS, dengan bagian lain tetap terpisah. Ganci mendukung nama 1–12 karakter, diawali huruf atau angka. Huruf kecil diubah ke kapital. Angka, spasi internal dan tanda hubung juga didukung. Ganti warna dasar, tulisan dan gaya relief. Di layar pendek, gulir panel pengaturan.
4. Tekan **Mulai cetak**. Pilih **Lihat printer** untuk melihat area lebih lebar atau **Fokus cetakan** untuk kembali ke alas. Kamu bisa menjeda, melanjutkan, membatalkan atau kembali ke lab. Pilih printer lain untuk menjalankan job kedua. Semua durasi dan gerakan hanya untuk game.
5. Setelah selesai, tekan **Ambil hasil**. Gunakan tombol nama untuk memeriksa benda di tangan. Pilih **Ke rak**, nomor kosong dan **Letakkan di sini**. Melalui **Pindah lokasi → Rak Hasil 3D**, ketuk rak atau pilih **Rak hasil 3D** untuk memeriksa, mengambil, menghapus atau memindahkan benda. Hanya satu hasil bisa dipegang. Letakkan sebelum mengambil remote atau memulai servis.
6. Hanya benda yang sudah dipajang disimpan, pada browser dan perangkat yang sama. Pekerjaan berjalan, hasil di alas dan benda di tangan berakhir saat reload. Reset koleksi memerlukan konfirmasi dan tidak mengubah workshop. Bila penyimpanan browser dibatasi, koleksi hanya berlaku selama sesi.

## Perubahan

- Dua job independen mengikuti animasi asli Creality dan Kingroon. Pertumbuhan lokal dilakukan dalam shader geometri tiap benda, termasuk huruf ganci. Warna, skala dan nama setiap hasil tersimpan terpisah. Tidak ada koneksi ke mesin fisik.
- Keempat GLB dari lampiran disalin utuh. Relief ganci dibuat pada Text_Anchor dengan bidang 50 × 17 mm dan tinggi 1,5 mm sebelum skala virtual. Empat gaya lokal menggunakan kontur Montserrat, Nunito, Orbitron dan Silkscreen. Sumber, hak cipta dan lisensi ada di [FONT-LICENSES.txt](assets/models/printing/FONT-LICENSES.txt).
- Dua setup siswa di ujung dekat pintu beserta terminal dan collider tidak lagi dibuat. Enam setup lain tetap di tempat. Lemari piala dipindahkan dekat PC terakhir. Serat meja guru memakai area kayu atlas asli dengan arah UV dan warna tersendiri. Pola serat merupakan pendekatan visual dari referensi.
- Rak kayu asli terpasang di dinding samping papan informasi dekat PC pojok. Rangka logam, serat kayu, tekstur, ukuran, hierarki dan titik pemasangan GLB tetap utuh. Rak menyorot halus saat didekati. Area tabrak mengikuti batas model.
- Nomor 1–3 di tingkat atas, 4–6 di tengah dan 7–9 di bawah mengikuti Print_Slot_01 sampai Print_Slot_09. Rak kosong di profil baru. Logo berdiri dengan kaki hitam kecil dan ganci bertumpu pada sisi panjangnya. Kaki hanya muncul bersama logo. Titik kuning pada pilihan nomor berarti slot terisi.
- Pilihan slot tersedia di rak dan panel. Kamera koleksi menampilkan tiga tingkat sekaligus dan mengarahkan pandangan sedikit ke bawah supaya ganci atas terlihat. Notifikasi printer lain muncul di bilah atas. Kamera yang diam di depan rak tidak memerlukan gambar ulang hanya untuk pergerakan jarum jam di luar layar.
- Koleksi dari V22 awal berpindah dari meja pojok ke rak secara otomatis memakai penyimpanan lokal dan nomor slot yang sama. Jika GLB rak gagal dimuat, akan muncul peringatan dan meja PC pojok kembali dipakai sementara sampai halaman dimuat ulang.
- WebGL, audio, fullscreen, tingkat kualitas dan eksplorasi tetap menggunakan sistem V21. Pemuat berbagi geometri dan material. Hanya bentuk huruf yang berbeda memerlukan buffer dinamis tersendiri. Efek motor mengikuti pengaturan audio workshop.

Lihat [hasil pengujian dan keterbatasan](QA-V22.md).
