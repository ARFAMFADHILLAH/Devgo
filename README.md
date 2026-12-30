
<div align="center">

  <img src="docs/assets/devgo-banner.svg" alt="DevGo Banner" width="100%" />

  # DevGo

  ### Code locally. Preview anywhere.

  **Ngoding lokal. Pratinjau di mana saja.**

  [![Status](https://img.shields.io/badge/status-in%20development-orange?style=for-the-badge)](#roadmap)
  [![Platform](https://img.shields.io/badge/platform-Android%20%7C%20iOS-blue?style=for-the-badge)](#aplikasi-mobile)
  [![Node.js](https://img.shields.io/badge/Node.js-TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](#teknologi)
  [![License](https://img.shields.io/badge/license-TBD-lightgrey?style=for-the-badge)](#lisensi)

  <br />

  <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=18&duration=3000&pause=1000&color=3B82F6&center=true&vCenter=true&width=600&lines=Preview+your+web+projects+instantly.;Scan+QR.+Open.+Start+Testing.;Your+local+development%2C+on+your+phone." alt="Typing SVG" />

  <br />

  **Preview aplikasi web lokal langsung dari smartphone melalui QR Code.**

</div>

---

## 🚀 Tentang DevGo

**DevGo** adalah developer tool yang memungkinkan developer melihat dan menguji aplikasi web yang sedang dikembangkan di komputer langsung melalui smartphone Android maupun iOS.

Terinspirasi dari pengalaman penggunaan Expo Go, DevGo menghadirkan cara yang lebih praktis untuk melakukan preview web project tanpa harus melakukan deployment ke hosting terlebih dahulu.

Developer cukup menjalankan CLI DevGo di direktori project, kemudian memindai QR Code menggunakan aplikasi DevGo di smartphone.

Server tetap berjalan di komputer. Smartphone hanya digunakan untuk mengakses dan menampilkan aplikasi web melalui WebView.

> DevGo bukan framework untuk membangun aplikasi native. DevGo berfokus pada preview aplikasi web dari lingkungan development lokal.

## ✨ Fitur Utama

- 📱 **Preview di Smartphone** — Tampilkan web project langsung di Android dan iOS.
- 🔳 **QR Code Connection** — Hubungkan komputer dan smartphone dengan memindai QR Code.
- ⚡ **Local Network** — Akses project melalui jaringan Wi-Fi/LAN yang sama.
- 🔄 **Live Development Preview** — Lihat perubahan aplikasi sesuai kemampuan hot reload atau live reload framework yang digunakan.
- 🧠 **Automatic Framework Detection** — Deteksi framework dan konfigurasi project secara otomatis.
- 🌐 **Multiple Framework Support** — Mendukung berbagai teknologi pengembangan web.
- 🔐 **Secure Connection** — Mengutamakan koneksi lokal dan validasi sesi.
- 🚧 **Remote Preview** — Dukungan akses melalui secure tunnel direncanakan untuk pengembangan berikutnya.

## 🛠️ Teknologi yang Didukung

DevGo dirancang agar dapat digunakan dengan berbagai teknologi web.

| Framework / Teknologi | Dukungan |
|---|---|
| PHP Native | Direncanakan |
| Laravel | Direncanakan |
| React.js | Direncanakan |
| Next.js | Direncanakan |
| Vue.js | Direncanakan |
| Nuxt.js | Direncanakan |
| Vite | Direncanakan |
| Custom Web Server | Direncanakan |

*Status dukungan akan diperbarui seiring perkembangan implementasi.*

## ⚙️ Cara Kerja

Alur kerja DevGo dibuat sesederhana mungkin.

<div align="center">
  <img src="docs/assets/devgo-flow.svg" alt="Alur kerja DevGo" width="100%" />
</div>

### 1. Jalankan DevGo CLI

Buka terminal di direktori project web kamu.

### 2. Jalankan Development Server

DevGo akan mendeteksi konfigurasi project dan membantu menjalankan atau menghubungkan development server.

### 3. Generate QR Code

CLI akan mencari alamat IP lokal komputer dan menghasilkan QR Code yang dapat dipindai.

### 4. Scan Menggunakan Smartphone

Buka aplikasi DevGo di smartphone, kemudian pindai QR Code dari terminal.

### 5. Preview Project

Project web akan langsung ditampilkan melalui WebView di smartphone.

## 🏗️ Arsitektur Project

DevGo menggunakan pendekatan monorepo agar pengembangan CLI, aplikasi mobile, dan protokol komunikasi dapat dikelola dalam satu repository.

```text
devgo/
│
├── apps/
│   └── mobile/              # Aplikasi Android & iOS
│
├── packages/
│   ├── cli/                 # DevGo Command Line Interface
│   ├── protocol/            # Shared communication protocol
│   └── config/              # Configuration management
│
├── docs/
│   └── assets/              # Banner, diagram, dan dokumentasi visual
│
├── examples/                # Contoh project web
│
├── .github/
│   └── workflows/           # CI/CD workflows
│
├── package.json
├── pnpm-workspace.yaml
├── PRD.md
├── README.md
└── LICENSE
```

## 💻 Teknologi Pengembangan

### CLI

- Node.js
- TypeScript
- Commander.js
- Chalk
- QR Code Generator

### Mobile Application

- Expo
- React Native
- Expo Camera
- React Native WebView

### Shared Package

- TypeScript
- Shared session protocol
- Project configuration

## 📦 Instalasi

> **Catatan:** DevGo masih dalam tahap pengembangan. CLI dan aplikasi mobile belum tersedia untuk instalasi publik.

Setelah CLI dirilis, pengalaman instalasi yang direncanakan:

```bash
npm install -g @devgo/cli
```

Kemudian jalankan DevGo dari direktori project:

```bash
devgo
```

Untuk pengembangan lokal, repository akan menyediakan instruksi instalasi dependency dan menjalankan workspace setelah implementasi awal tersedia.

## 📝 Konfigurasi

DevGo direncanakan mendukung file konfigurasi `devgo.config.ts` untuk project yang membutuhkan pengaturan khusus.

Contoh konfigurasi:

```typescript
import { defineConfig } from "@devgo/cli";

export default defineConfig({
  name: "my-web-project",

  server: {
    command: "npm run dev",
    port: 5173,
    host: "0.0.0.0",
  },

  preview: {
    platform: ["android", "ios"],
  },
});
```

*Contoh di atas merupakan rancangan konfigurasi dan belum menjadi API yang tersedia.*

## 🗺️ Roadmap

Pengembangan DevGo dilakukan secara bertahap.

- [ ] **Phase 1 — CLI & LAN Preview**
  - [ ] Inisialisasi monorepo
  - [ ] Framework detection
  - [ ] Development server integration
  - [ ] Local IP detection
  - [ ] QR Code generation

- [ ] **Phase 2 — Mobile Application**
  - [ ] Setup Expo & React Native
  - [ ] QR Code scanner
  - [ ] WebView integration
  - [ ] Connection status
  - [ ] Loading dan error handling

- [ ] **Phase 3 — Developer Experience**
  - [ ] Automatic reconnect
  - [ ] Preview session history
  - [ ] Connection diagnostics
  - [ ] Additional framework adapters

- [ ] **Phase 4 — Remote Preview**
  - [ ] Secure tunnel
  - [ ] Session authentication
  - [ ] Session expiration
  - [ ] Access revocation

- [ ] **Phase 5 — Advanced Features**
  - [ ] Multiple project sessions
  - [ ] Device viewport preview
  - [ ] Network diagnostics
  - [ ] Improved developer workflow

- [ ] **Phase 6 — Public Release**
  - [ ] Documentation
  - [ ] Automated testing
  - [ ] CI/CD pipeline
  - [ ] CLI distribution
  - [ ] Mobile application release

## 🔐 Keamanan

Keamanan menjadi salah satu prioritas dalam pengembangan DevGo.

Beberapa prinsip yang direncanakan:

- Secara default menggunakan jaringan lokal.
- Tidak membuka development server ke internet secara otomatis.
- Validasi URL dan sesi ketika QR Code dipindai.
- Membatasi navigasi WebView sesuai konfigurasi project.
- Remote preview menggunakan koneksi tunnel yang aman.
- Sesi remote dapat kedaluwarsa dan dicabut.

## 🤝 Kontribusi

Kontribusi dari developer lain sangat terbuka untuk membantu pengembangan DevGo.

Jika ingin berkontribusi:

1. Fork repository ini.
2. Buat branch baru untuk perubahan kamu.
3. Lakukan perubahan dan pengujian.
4. Commit perubahan dengan pesan yang jelas.
5. Buat Pull Request.

```bash
git clone https://github.com/DevGo-Project/devgo.git

cd devgo

git checkout -b feature/nama-fitur
```

*Sesuaikan URL repository setelah alamat repository resmi ditetapkan.*

## 🎯 Tujuan Project

DevGo dibuat dengan tujuan menyederhanakan proses preview aplikasi web selama development.

Developer tidak perlu terus-menerus membuka browser di komputer atau melakukan deployment hanya untuk memeriksa tampilan aplikasi melalui smartphone.

**Write code on your computer. Preview it on your phone.**

## 📄 Lisensi

Lisensi project akan ditentukan sebelum rilis publik.

---

<div align="center">

  ### DevGo

  **Code locally. Preview anywhere.**

  Built for developers, by Arfa. 💙

  <sub>Project ini masih dalam tahap pengembangan aktif.</sub>

</div>
