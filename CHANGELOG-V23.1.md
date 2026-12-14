# LAB TAV KARNAS V23.1
## Revisi ukuran, kursi dan rak sepatu

Revisi lanjutan dari patch V23. Semua ukuran di bawah adalah perkiraan di ruang virtual. Skala dipilih dengan membandingkan objek terhadap meja, tinggi jendela, dan ruang yang tersedia.

| Objek | Perubahan dari V23 | Hasil |
|---|---|---|
| Freezer MODENA | +28% pada setiap sumbu | Lebar 74 cm, tinggi 106 cm. Tutup tetap berputar pada engsel aslinya. |
| Dispenser Miyako | +22% | Lebar 38 cm, tinggi 52 cm di atas dudukan. Kamera keran, gelas, aliran air dan target sentuh mengikuti skala. |
| Galon | +22% | Diameter 33 cm, tinggi 60 cm. Puncak rangkaian sekitar 166 cm dari lantai. |
| Kursi bulat charcoal | +20% | Tinggi 54 cm. Satu di depan masing-masing dari enam monitor PC siswa, satu di meja servis dan satu sebagai dudukan dispenser. |
| Rak sepatu | Lebar +32%, kedalaman +22%, tinggi +9% | Sekitar 158 × 43 × 114 cm. Tetap di luar ruang, di bawah jendela. |
| Sepatu | Dari 20 ke 8 pasang | Ukuran sepatu tetap. Jumlah per tingkat dari bawah ke atas adalah 2, 2, 1, 2, 1. |

Jumlah delapan pasang merupakan pilihan desain untuk memberi lebih banyak ruang kosong. Kursi pada meja servis sejajar dengan posisi duduk yang sudah ada. Meja guru dan kedua baris meja PC tetap di tempat semula. Kursi PC adalah furnitur dengan batas tabrakan. Fitur duduk di meja servis tetap menggunakan tombol **Duduk / Mulai servis**.

### Penempatan dan tampilan

- Titik pandang Meja komputer menampilkan seluruh kursi. Titik berdiri Jam dinding KARNAS mundur untuk menghindari kursi servis. Jam dan meja tetap di lokasi semula.
- Area tabrakan, bayangan kaki kursi, tampilan keran dan posisi interaksi mengikuti ukuran baru. Kursi berbagi data geometri dan material. Renderer melewati kursi di luar bidang pandang dan menggunakan instancing jika tersedia.
- Ketiga skrip yang berubah dimuat dengan parameter versi 23.1. Nama berkas, folder, material, tekstur, data tersimpan, serta hierarki GLB dipertahankan.

### Aset V23 yang digunakan kembali

Semua berkas berikut berada di `assets/models/environment/`. Tidak perlu menyunting GLB.

| Nama berkas | Node atau titik acuan |
|---|---|
| `Kursi_Bulat_Charcoal_V23.glb` | `Floor_Anchor`, `Dispenser_Anchor`, `Foot_FL`, `Foot_FR`, `Foot_RL`, `Foot_RR` |
| `Freezer_MODENA_Professional_V23.glb` | `Floor_Anchor`, `Back_Wall_Anchor`, `Lid_Pivot` |
| `Dispenser_Miyako_WD289HC_V23.glb` | `Base_Anchor`, `Bottle_Anchor`, `Cool_Tap_Lever`, `Cool_Water_Visual_Anchor`, `Cup_Anchor` |
| `Galon_Air_19L_Transparan_V23_Transmission.glb` | `Bottle_Mount_Anchor`, `Bubble_Anchor`, `Bottle_Cap`, `Bottle_Shell`, `Water_Volume`, `Water_Surface` |
| `Rak_Sepatu_Industrial_XL_V23.glb` | `Back_Wall_Anchor` dan `Shoe_Pair_Slot_` nomor 02, 04, 05, 07, 10, 13, 16, 19 |
| `Adidas_Handball_Spezial_Midnight_V23_V3_Master.glb` | `Pair_Placement_Anchor`, `Shoe_Left`, `Shoe_Right` |

Semua titik acuan tersedia. Bila perangkat tidak mendukung instancing, setiap salinan yang terlihat digambar terpisah dari buffer model yang sama.

