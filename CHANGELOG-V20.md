# Perubahan V20

**LAB TAV KARNAS V20 — INTERACTIVE SERVICE STATION & VIRTUAL POWER SYSTEM**

Dibangun dari Lab-TAV-V19.zip dengan SHA-256 `5ae3c72e735de834ce25553483faab8dc53738d1acb2999abe2271dcbd967ccb`. Berkas sumber V19 tetap terpisah.

## Meja dan interaksi

- Panel QUICK 857D menghadap pemain. Solder, gulungan dan kabel disusun ulang. Ukuran seluruh GLB, lokasi meja, tempat sampah, alas, PCB, pinset dan batas tabrakan V19 dipertahankan.
- Terminal belakang menggunakan pembuat geometri terminal printer dengan empat soket dan casing putih. Terminal meja lain tetap menggunakan konfigurasi lama.
- Kabel utama hitam mengikuti tepi belakang meja menuju dinding. Dua steker GLB bergerak secara bergiliran. Kabel dan selang berbagi buffer model, dengan pembengkokan melalui shader.
- Empat status permainan tersedia, yaitu DISCONNECTED, CONNECTED, STANDBY dan ACTIVE. Memutus terminal menonaktifkan indikator kedua alat. Tidak ada perhitungan listrik, panas, aliran udara atau peleburan.
- Pemilihan memakai raycasting, sorotan dan menu. Pemain dapat mengambil satu benda atau gagang, memutar benda kecil, menggerakkan kenop dan sakelar, menjepit token, memutar gulungan dan menggerakkan tutup melalui Lid_Pivot.
- Empat kamera, zoom, kontrol mouse dan sentuhan, HUD ringkas, efek Web Audio, reset dan progres lima token. Identifikasi PCB mencakup resistor, kapasitor, LED, IC dan konektor.

## Struktur

- `js/service-station.js` memuat aset dan menjalankan pass material WebGL meja.
- `js/service-cables.js` menata kabel dan memakai kembali geometri terminal.
- `js/service-motion.js` menangani pose awal, transformasi node serta animasi.
- `js/service-power.js` menyimpan status fiktif.
- `js/service-camera.js` menghitung transisi kamera dan perpotongan ray dengan batas node lalu segitiga. Papan dasar PCB yang berlubang memakai volume batasnya agar celah kecil tetap mudah dipilih.
- `js/service-minigame.js` mengelola petunjuk, slot, pencocokan dan daur ulang.
- `js/service-audio.js` membuat suara pendek saat pemain berinteraksi.
- `js/service-interaction.js` dan `css/service-station.css` mengatur input dan HUD.
- `js/lab.js` menghubungkan mode servis dengan kamera, renderer dan navigasi V19. Seluruh GLB servis ada di `assets/models/service/`. Tidak ada dependensi CDN atau pergantian model berdasarkan jarak.
