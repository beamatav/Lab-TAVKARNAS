# LAB TAV KARNAS V25 · Advanced Robotics Simulator
## Pratinjau integrasi

**Batas versi** — Paket ini dibuat untuk salinan [main 0cd2ef2](https://github.com/beamatav/Lab-TAVKARNAS/tree/0cd2ef20cb3e1353f967797de0aab4293545599c) yang teridentifikasi sebagai V23.1, ditambah TAV OS berlabel V24 dari lampiran. Tidak ditemukan snapshot situs V24 STABLE yang sudah terintegrasi. Jika kamu punya V24 terpisah, jangan timpa versi tersebut dengan dua file pengganti paket ini.

## Cara mencoba

1. Pilih **Pindah lokasi → Lintasan robot → ROBOTICS LAB**. Pilih RED atau BLUE. Dalam mode Auto, pilih **Mulai**. Tombol **Duo** mengembalikan kedua robot ke START dan menjalankannya bersama.
2. Pilih kamera **Atas**, **Samping** atau **Ikuti**. Geser untuk mengorbit, cubit atau gulir untuk zoom. Tombol panah melingkar memulihkan kamera. **Keluar** atau Esc mengembalikan tampilan semula.
3. Gunakan **Manual** dengan tombol arah, WASD atau panah keyboard. Lepaskan untuk berhenti. Saat beralih ke Auto, robot membaca garis di tempatnya. Jika tidak menemukan garis, dekatkan secara manual atau gunakan **Reset**.
4. **Jeda** menghentikan simulasi robot terpilih sementara. **Stop** mempertahankan posisi. **Reset** mengembalikan posisi dan pencatat perjalanan robot terpilih. **Setel → Pulihkan setelan** mengembalikan nilai kontrol. Saat menjelajah, **Stop semua** menghentikan kedua robot.
5. Pilih **Meja komputer → Duduk → Robot Studio → Lab 3D**. Pilih robot, atur kecepatan, respons belok serta jangkauan sensor, lalu tekan **Mulai**. Klik **Berdiri** untuk mengamati robot di lab. Buka lagi Robot Studio untuk mengecek posisi atau mengirim perintah.
6. **Editor 2D** memakai papan pratinjau terpisah. Tiga preset asli, edit titik, undo, simpan, buka dan format proyek lama tetap tersedia. Hanya lintasan fisik virtual yang sudah ada di lab yang digunakan untuk Auto 3D. Papan kustom tetap lokal karena seluruh mat digunakan dua jalur dengan gerbang finis tetap. Jika tidak tersambung ke lab, hanya pratinjau lokal yang aktif.

## Perubahan teknis

- Kedua ICHIBOT Ultimate 5 Max di snapshot asal dibentuk oleh fungsi WebGL `ultimate5Max` dalam `js/lab.js`. Tidak ada dua GLB robot terpisah dalam repo ini. Bodi, posisi START, skala, material dan warna ban dipertahankan. Setiap roda, tutup dan baut memakai rentang vertex aslinya dengan pivot lokal di sumbu X pada Y = 20, Z = −58 dalam koordinat model. Jari-jari roda di dunia 0,04 dan jarak antarroda 0,312.
- Peta sensor dikalibrasi dari koordinat lintasan asli di atlas `lab.png`. Dua mask 512 × 512 dibuat sekali. Mask memisahkan jalur warna pada persimpangan dan mengabaikan teks serta cabang buntu. Gerbang merah berada pada (250, 94), biru pada (400, 68).
- Lima sektor virtual merangkum 41 sampel optik di depan poros. Indikator memetakan lima zona kiri ke kanan pada busur sensor yang punya 14 detail visual. Simpangan tertimbang dan pengaturan kontrol menghasilkan dua kecepatan roda. Posisi dan arah dihitung dari jarak tempuh roda pada langkah tetap 1/120 detik, maksimal 18 langkah per frame. Tidak ada interpolasi robot dari satu titik jalur ke titik berikutnya.
- Lap dihitung sekali sampai reset atau mulai ulang. Ujung depan harus melintasi gerbang yang tepat dalam arah maju. **Terlacak** menunjukkan persentase waktu sensor mendeteksi jalurnya. Tidak ada skor, misi tambahan, peringkat atau perintah perangkat fisik.
- Keadaan gerak ditangani satu simulasi game. Sesi Robot Studio menggunakan pesan dengan ID, konfirmasi, pemeriksaan sumber, origin dan kanal per sesi. Data game dikirim maksimal delapan kali per detik di luar balasan perintah. Perintah manual kedaluwarsa bila masukan terputus.
- TAV OS Desktop Engine dari ZIP dipakai sebagai aplikasi yang dimuat saat duduk di meja. Setiap PC yang dibuka menyimpan jendelanya selama tab lab tetap terbuka. Sembilan aplikasi lain tetap tertanam pada engine seperti lampiran. Hanya Robot Studio dipisah agar bisa diperbarui tanpa mengganti aplikasi lain. Penyimpanan aplikasi lama tetap memakai kunci asal pada origin situs.
- PC guru dapat menerima keluaran Presentation Center untuk TV dan memulihkan gambar Safety Gate. Slicer bawaan TAV OS tetap memiliki perilaku prototipe dari lampiran. Pencetakan 3D di ruangan tetap menggunakan Virtual Slicer game. Tidak ada perubahan pada GLB, tekstur, audio sumber atau pengaturan GitHub Pages.

