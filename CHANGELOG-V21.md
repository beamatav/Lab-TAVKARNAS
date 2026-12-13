# LAB TAV KARNAS V21 — IMMERSIVE ELECTRONICS WORKSHOP SIMULATOR

Patch inkremental untuk [V20 STABLE, commit 6fcb236](https://github.com/beamatav/Lab-TAVKARNAS/tree/6fcb236420de8eaa3f7a989f0946411f6f0a4ad2). Tidak ada aset pengganti, penghapusan file, perubahan pengaturan Pages atau dependensi baru.

## Mulai bermain

Pilih **Pindah lokasi → Meja Servis → Duduk / Mulai servis**. Kamu bisa langsung bermain bebas. Pilih objek di meja atau melalui daftar kiri bawah. Tekan **Berdiri** untuk kembali ke titik eksplorasi semula. Progres disimpan selama halaman terbuka.

- **Kamera.** Geser layar atau mouse untuk menoleh. Daftar kanan bawah menyediakan Duduk, Atas, Makro PCB, Inspeksi dan Fokus alat. Gunakan roda mouse, cubit atau slider untuk zoom. Ikon panah melingkar kecil di samping kamera memusatkan ulang pandangan. ESC menutup panel atau tampilan khusus, lalu kembali berdiri.
- **Kontrol alat.** Setelah Ambil, seret di area kerja untuk membidik. Lihat memisahkan gerak pandangan dari gerak alat. Presisi mengecilkan langkah bidik. Pilih panah target untuk bantuan arah atau ketuk target langsung. Kembalikan melepaskan alat. Di Inspeksi, seret untuk memutar PCB, gulungan atau pinset yang dipegang.
- **Daya permainan.** Pilih Terminal, lalu Pasang steker dan Aktifkan sakelar. Pilih QUICK atau 936 dan tekan Aktifkan. HUD memperlihatkan OFFLINE, STANDBY, READY dan ACTIVE. Hanya indikator serta aksi permainan yang dipengaruhi.
- **QUICK dan 936.** QUICK membuka target amber yang terkunci. 936 menyelesaikan titik puzzle yang tersedia. Arahkan lingkaran putih ke target lalu tekan Interaksi atau ketuk target. Target yang selesai ditandai hijau. Efek energi, asap dekoratif dan suara dipicu oleh progres permainan. Skor bantuan panah adalah 82%. Bidikan bebas dan ketukan akurat dapat mencapai 100%.
- **Stok.** Satu titik 936 yang selesai menggunakan satu unit. Stok awal 4 dari 8. Pilih gulungan, lalu Putar + isi untuk memulihkan stok. Lilitan berubah mengikuti stok.
- **Pinset dan alas.** Gunakan Interaksi pada komponen yang tersedia. Saat komponen terjepit, gunakan Putar, arahkan ke slot kosong dan tekan Letakkan. Kamu juga bisa mengetuk slot. Dari Makro, pilih Alas untuk melihat kompartemen. Pilih kembali komponen yang tersimpan dan gunakan Ke PCB untuk mengembalikannya. Slot yang sudah terisi atau terlalu dekat akan ditolak. Tata memindahkan pinset atau gulungan ke tempat parkir kedua. Posisi asal mengembalikannya.
- **PCB.** Delapan komponen memakai bagian asli GLB, dengan status LOCKED, AVAILABLE, SELECTED, REMOVED, PLACED dan COMPLETED. Ketuk komponen di Makro untuk melihat informasinya. Cocokkan membuka permainan empat pasangan nama dan bentuk. Buka tutup tempat sampah dan gunakan Buang token untuk memilah token anorganik.
- **Kendali sesi.** Undo membatalkan gerakan atau mengembalikan riwayat aksi permainan hingga 64 langkah. Menu reset menyediakan Reset PCB, Reset Workshop dan Ulangi tantangan ketika tantangan aktif. Reset PCB mengosongkan slot komponen dan mengembalikan stok serta skor PCB. Reset Workshop juga mengembalikan alat, daya, kabel, tutup, kamera dan mode bebas. Preferensi suara dan kualitas efek tetap berlaku.

## Tantangan pilihan

Buka menu bendera di kiri atas. Semua tantangan memakai kondisi meja saat ini. Pilih **Ulangi tantangan** di menu reset untuk memulai dengan meja bersih. Memilih Bengkel bebas mengakhiri tantangan tanpa menghapus hasil di meja.

| Tantangan | Sasaran |
| --- | --- |
| Identifikasi komponen | Cocokkan empat nama dengan komponen PCB |
| Penggantian komponen | Simpan satu komponen di alas lalu tempatkan kembali pada PCB |
| Pemulihan sambungan | Selesaikan tiga titik 936 |
| Inspeksi PCB | Amati empat komponen berbeda |
| Pemilahan komponen | Isi slot bernomor 1, 2 dan 3 |
| Tantangan presisi | Selesaikan dua titik dengan skor masing-masing minimal 90% |
| Organisasi meja | Simpan dua komponen, pilah token dan kembalikan alat |

## Tampilan dan performa

- Pencahayaan lokal, aksen target, bayangan kontak dan efek transparan menggunakan koordinat dunia dari model V20. Lapisan efek menggambar penanda dan partikel. Alat serta komponen tetap berupa geometri GLB.
- Pengaturan mencakup sensitivitas, volume utama, efek, suasana lab dan bisu. Web Audio membentuk suara sintetis dengan panning stereo bila didukung.
- LOW, MEDIUM dan HIGH membatasi jumlah partikel per efek menjadi 3, 9 dan 17. Kapasitas bersama 40 partikel. MEDIUM menjadi pilihan awal. Kualitas GLB dan resolusi tekstur tetap sama untuk ketiga pilihan.
- Pemeriksaan bidang pandang membatasi penggambaran bagian yang tidak tampak. Ketika meja memenuhi seluruh bingkai makro, benda ruangan yang tertutup meja tidak perlu digambar. Shader dan buffer kabel V20 digunakan kembali.

Semua aktivitas workshop merupakan puzzle fiktif tanpa parameter kelistrikan, pemanasan, aliran udara atau proses kerja alat nyata.
