# LAB TAV KARNAS V26 · Electronics Lab dan HUD seluler

**Playable Preview** di atas V25 `0155b2c71018b632e2006d550dff59d8fdab53b7`. Konfirmasi Android pemilik masih diperlukan.

## Ruangan

- Posisi lama PC04 di deretan lemari piala terdekat TV berdiri kini menjadi Electronics Workbench. Pusat meja berada di (3,52 m, 0 m, −2,95 m), berputar −90° terhadap sumbu Y. Sisi depan menghadap lorong. TV, lemari piala, meja servis, printer dan meja lain tetap di tempat semula.
- ID PC siswa 01, 02, 03, 05 dan 06 tetap berlaku. PC Guru tetap tersedia. Tidak ada kursi, opsi teleport, interaksi duduk, atau stopkontak khusus PC04. Geometri meja lama tampil sementara saat aset opsional belum siap. Meja sementara ini tidak menyediakan sesi PC.
- Satu workbench, delapan alat dan 19 model komponen individual menggunakan GLB asli. Transformasi alat mengikuti data penempatan. Gambar LCD, lampu, gerakan laci dan kontrol memakai renderer WebGL yang sudah ada. Model komponen dimuat sesuai kebutuhan. Katalog gabungan dan bahan referensi tidak diunggah.
- TAVBoot tetap mengawasi pemuatan utama. Modul Electronics dimuat sesudah lab siap dan menyediakan pemulihan terpisah. Simulasi menggunakan loop lab, dengan pembaruan grafik terbatas saat ditampilkan.

## Cara bermain

1. Pilih **Pindah lokasi → Electronics Lab**, lalu ketuk meja atau tombol **Electronics Lab**. Pilih **Lihat 3D** untuk memeriksa alat aktif dan **Panel** untuk kembali. Tombol **Keluar** atau Esc mengembalikan kontrol ruangan.
2. Contoh **LED**, **Tombol**, **Pulsa** dan **Latihan pasif** mengganti eksperimen aktif. Simpan sebelum berpindah contoh. Untuk contoh pulsa, buka Osiloskop dan pilih Generator pada CH1. Ubah gelombang, frekuensi atau amplitudo di Generator. **Tahan** membekukan sampel. Pilih **Jalankan** untuk melanjutkan.
3. Catu DC dan Generator memiliki sakelar output terpisah. Multimeter menampilkan nilai sinyal virtual pada titik uji terpilih. Untuk gelombang berubah, nilai yang ditampilkan adalah sampel sesaat. **Latihan pasif** menyediakan contoh Ω dan kontinuitas saat sumber tidak aktif. Simbol — atau OL menandakan hasil tidak tersedia.
4. Di **Kabinet**, pilih salah satu dari 24 laci, lalu pilih item. Di **Breadboard**, ketuk sel kosong. Menu Token memuat seluruh koleksi. Pilih sebuah sumber, ketuk **Hubungkan**, lalu pilih LED, IC NOT atau titik uji. Satu input per tujuan. Sumber bisa berupa DC, generator, tombol, Arduino, ESP32 atau IC NOT. Titik uji pertama menurut urutan grid dibaca sebagai Board. Tekan tombol untuk mengubah input virtual. Gunakan Pindah, Putar, Hapus, Putus input, Urungkan atau Kosongkan bila perlu.
5. Editor menggunakan 12 posisi dari 830 titik asli. Komponen yang terlalu besar atau bertumpuk ditempatkan di zona terpisah pada alas. Komponen di luar aturan digital berfungsi sebagai token visual. Laci yang tidak memiliki model cocok diberi keterangan. Tidak ada simulasi analog umum.
6. **Arduino** dan **ESP32** masing-masing menerima satu perintah per eksekusi. Gunakan `HIGH`, `LOW`, `INPUT`, `BLINK 1` sampai `BLINK 10`, atau `PWM 0` sampai `PWM 100`. Perubahan kode berlaku ketika dijalankan lagi. Wi-Fi dan OLED hanya pratinjau. Gunakan Reset trainer untuk menghentikan dan mengembalikan contoh.
7. **Proyek** menyediakan simpan dan buka lokal, ekspor dan impor JSON versi 1 hingga 32 KiB, lampu, tiga laci meja, serta percobaan ulang pemuatan komponen. Reset lab hanya mengatur ulang simulasi aktif. Satu slot lokal digunakan bersama dalam browser pada origin situs ini, dengan kunci `tav.electronics.v26.1`. Riwayat urungkan, buffer Hold dan log bersifat sementara.
8. Tombol **EL · Terhubung** di taskbar TAV OS membuka simulasi yang sama setelah meninggalkan kursi. Pesan peluncuran memerlukan origin, sumber frame, versi, nama kursi dan nomor sesi yang benar. Menu ruangan tetap tersedia tanpa OS. Penyimpanan proyek menggunakan browser dan JSON, tanpa sinkronisasi File Explorer.

## HUD dan kompatibilitas

Tombol kontekstual berbagi kolom di atas navigasi. Status dan barang cetak memakai ruang tersendiri. Stop semua dapat dijangkau selama eksplorasi saat robot berjalan. Kontrol yang tidak terkait disembunyikan selama modal. Aturan seleksi teks dan menu konteks hanya berlaku pada antarmuka permainan. Kolom teks, editor, pilihan bawaan dan impor file tetap tersedia. Mode potret HP tetap menggunakan gerbang rotasi V25.

Seluruh perilaku elektronik adalah simulasi edukasi fiktif. Tidak ada akses perangkat keras, unggahan firmware, ataupun pengukuran fisik.
