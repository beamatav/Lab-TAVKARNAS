<div align="center">

# 🏫 LAB TAV KARNAS

### ✨ Virtual Lab • Digital Twin • Interactive 3D ✨

**Teknik Audio Video — SMK Karya Nasional Kuningan**

*Laboratorium nyata, pengalaman virtual. Jelajahi, sentuh, dan hidupkan teknologinya!* 🤖

![Version](https://img.shields.io/badge/Version-V15-8b7edb?style=for-the-badge)
![WebGL](https://img.shields.io/badge/3D-WebGL-ef9caa?style=for-the-badge&logo=webgl)
![GitHub Pages](https://img.shields.io/badge/Hosted_on-GitHub_Pages-79b8a9?style=for-the-badge&logo=github)
![Status](https://img.shields.io/badge/Status-In_Development-f2c66d?style=for-the-badge)

[![Mulai Tur Virtual](https://img.shields.io/badge/▶_MULAI_TUR_VIRTUAL-326c61?style=for-the-badge)](https://beamatav.github.io/Lab-TAVKARNAS/)

📱 Putar HP ke landscape untuk pengalaman terbaik!

🌷 **Made with creativity, technology & a little bit of magic.** 🌷

</div>

---

## 🌱 Tentang Proyek

**Lab TAV KARNAS** adalah proyek tur virtual 3D yang merekonstruksi Lab Robotic jurusan Teknik Audio Video di SMK Karya Nasional Kuningan. Proyek ini menggabungkan pemodelan 3D, animasi, pemrograman web, dan interaksi real-time agar pengguna dapat mengenal lingkungan laboratorium melalui browser.

Bukan sekadar melihat ruangan: kamu bisa berjalan, membuka pintu, mencoba animasi printer 3D, menjalankan robot line follower, bahkan mengatur suhu AC virtual! 🐣

> 🧸 **Our little lab, our big imagination.**

## 🎮 Apa yang Bisa Kamu Lakukan?

| Ikon | Fitur | Pengalaman |
| :---: | :--- | :--- |
| 🚪 | Pintu interaktif | Buka dan tutup pintu dengan animasi engsel. |
| 🖨️ | Creality Ender-3 V3 SE | Ketuk kenop LCD untuk demo animasi 12 detik. |
| ⚙️ | Kingroon KP3S | Ketuk LCD atau tombol demo untuk animasi 10 detik. |
| 🤖 | ICHIBOT Line Follower | Jalankan robot merah dan biru menuju FINISH masing-masing. |
| ❄️ | AC GREE virtual | Ambil remote, arahkan kamera ke AC, lalu atur daya dan suhu 16–30°C. |
| 🖥️ | Setup komputer | Jelajahi monitor ASUS, keyboard, mouse, meja, dan laci 3D. |
| ☕ | Meja guru | Temukan monitor Dell, CCTV, remote, dan gelas KARNAS. |
| 🕒 | Jam KARNAS | Jam dinding mengikuti waktu perangkat. |
| 🪄 | Mode HD | Pilih kualitas HD atau Ringan tanpa mengganti model GLB. |
| 🧢 | Smart Blind Hat | Lihat poster proyek elektronik siswa TAV. |

> Semua interaksi dengan printer, robot, dan AC merupakan simulasi virtual, bukan kendali terhadap perangkat fisik.

## 🕹️ Panduan Bermain

| Kontrol | 📱 HP / Tablet | 💻 PC / Laptop |
| :--- | :--- | :--- |
| Bergerak | Joystick kiri | W, A, S, D |
| Melihat sekitar | Geser layar | Seret mouse / ← → |
| Interaksi | Ketuk objek atau tombol | Klik objek atau tombol |
| Buka pintu | Ketuk gagang / Buka pintu | Klik gagang / E saat dekat |
| Pindah lokasi | Menu Pindah lokasi | Menu Pindah lokasi |
| Layar penuh | Tombol ⛶ | Tombol ⛶ |

**Tips:** Untuk HP, gunakan posisi landscape dan tekan tombol fullscreen. Jika terasa berat, pilih mode **Ringan**. Ketersediaan fullscreen dan penguncian rotasi bergantung pada browser.

## 🛠️ Dibangun Menggunakan

<div align="center">

![HTML5](https://img.shields.io/badge/HTML5-fff0e6?style=for-the-badge&logo=html5&logoColor=e34f26)
![CSS3](https://img.shields.io/badge/CSS3-e8efff?style=for-the-badge&logo=css3&logoColor=1572b6)
![JavaScript](https://img.shields.io/badge/JavaScript-fff3c4?style=for-the-badge&logo=javascript&logoColor=7b6815)
![WebGL](https://img.shields.io/badge/WebGL-fce6ee?style=for-the-badge&logo=webgl&logoColor=990000)
![glTF](https://img.shields.io/badge/GLB%20%2F%20glTF-e7f5e4?style=for-the-badge&logo=gltf&logoColor=518b43)

</div>

- Renderer WebGL khusus dengan model GLB dan tekstur lokal.
- Buffer model bersama untuk furnitur yang digunakan berulang kali.
- Animasi printer dan pintu, collision, serta navigasi kamera.
- GitHub Pages dan GitHub Actions untuk publikasi website.

## 📦 Struktur Proyek

Struktur berikut berada **di dalam ZIP deployment**, yang diekstrak oleh GitHub Actions.

```text
Lab-TAV/
├── index.html              # Halaman utama
├── css/
│   └── style.css          # UI, landscape & fullscreen
├── js/
│   ├── lab.js             # Ruangan, interaksi & animasi
│   ├── models.js          # Pemuatan model GLB
│   ├── remote.js          # Remote AC virtual
│   └── experience.js      # Loading & kualitas grafik
└── assets/
    ├── models/            # Furnitur & peralatan 3D
    ├── runtime/           # Data animasi printer
    └── textures/          # Tekstur ruangan & objek
```

<details>
<summary>🧩 Daftar 16 model GLB dalam V15</summary>

| Area | Aset |
| :--- | :--- |
| Komputer | Meja Kayu TAV, ASUS ExpertCenter, keyboard ASUS CW100, mouse ASUS CW100 |
| Penyimpanan | KENMASTER 50 laci, KIMPLAST 3 laci |
| Printer | Creality Ender-3 V3 SE, Kingroon KP3S |
| Pintu masuk | Pintu aluminium, jendela, rak sepatu |
| Meja guru | Dell P2419H + CCTV, gelas KARNAS, remote GREE |
| Dinding | AC GREE, ventilasi 3 panel |

</details>

## 🐾 Perjalanan Pengembangan

| Versi | Fokus upgrade |
| :--- | :--- |
| V1–V7 | Recovery lab, robot, jam, meja guru & detail kaca |
| V8–V10 | Kingroon animasi, skala printer & kabel daya |
| V11–V12 | Website modular, GLB konsisten & landscape HD |
| V13 | Pintu interaktif, jendela & rak sepatu |
| V14 | Remote AC, monitor Dell, gelas & material ruangan |
| **V15** | **Penyempurnaan material, kaca, posisi jam & remote di tengah layar** |

## 🚀 Menjalankan & Deploy

**Online:** langsung buka [Virtual Lab TAV KARNAS](https://beamatav.github.io/Lab-TAVKARNAS/).

**Lokal:** ekstrak ZIP proyek, buka terminal pada folder yang berisi `index.html`, lalu jalankan server HTTP (jika Python tersedia):

```bash
python -m http.server 8000
```

Buka `http://localhost:8000` di browser. Jangan membuka `index.html` melalui `file://` karena aset terpisah menggunakan permintaan HTTP.

<details>
<summary>🌐 Update melalui GitHub Actions</summary>

1. Upload `Lab-TAV-V15.zip` ke root repository.
2. Pada `.github/workflows/pages.yml`, sesuaikan perintah ekstraksi:

   ```yaml
   unzip -q Lab-TAV-V15.zip -d site
   ```

3. Commit perubahan, pastikan Settings → Pages menggunakan GitHub Actions, lalu cek tab Actions.

</details>

## 🌼 Catatan Pengembangan

Proyek masih terus dikembangkan. Kemiripan ukuran dan detail ruangan merupakan rekonstruksi virtual, bukan hasil pengukuran fisik yang terverifikasi. Kualitas rendering, kecepatan loading, dan FPS bergantung pada perangkat serta dukungan WebGL. Grafik menggunakan pencahayaan sederhana, belum renderer PBR penuh.

## 💌 Kredit

<div align="center">

### 👨‍💻 M. Brama · XII TAV

**Project Developer & 3D Asset Creator**

SMK Karya Nasional Kuningan  
Teknik Audio Video · Lab Robotic

🤍 Dikembangkan sebagai proyek eksplorasi teknologi dan kreativitas siswa, dengan bantuan AI dalam integrasi dan pengembangan kode.

Nama merek dan logo yang ditampilkan adalah milik pemiliknya masing-masing. Proyek ini bersifat edukatif dan bukan produk resmi produsen perangkat.

---

⭐ Jika kamu suka proyek ini, boleh beri star pada repository!

**[Jelajahi Lab](https://beamatav.github.io/Lab-TAVKARNAS/) · [Repository](https://github.com/beamatav/Lab-TAVKARNAS)**

`Made with curiosity, coffee & countless upgrades ☕🤖`

</div>
