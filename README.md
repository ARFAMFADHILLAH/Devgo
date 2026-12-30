<div align="center">

  # DevGo

  ### Code locally. Preview anywhere.

  **Ngoding lokal. Pratinjau di mana saja.**

  [![Status](https://img.shields.io/badge/status-active-green?style=for-the-badge)](https://github.com/arfamuhammadfadhillah/Devgo)
  [![Platform](https://img.shields.io/badge/platform-Android%20%7C%20iOS-blue?style=for-the-badge)](https://expo.dev)
  [![Node.js](https://img.shields.io/badge/Node.js-TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://nodejs.org)
  [![License](https://img.shields.io/badge/license-MIT-lightgrey?style=for-the-badge)](LICENSE)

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

---

## ✨ Fitur Utama

| Fitur | Deskripsi |
|-------|-----------|
| 📱 **Preview di Smartphone** | Tampilkan web project langsung di Android dan iOS via WebView native |
| 🔳 **QR Code Connection** | Hubungkan komputer dan smartphone dengan memindai QR Code di terminal |
| ⚡ **Local Network (LAN)** | Akses project melalui jaringan Wi-Fi/LAN yang sama tanpa internet |
| 🔄 **Live Development Preview** | Lihat perubahan aplikasi sesuai kemampuan hot reload/live reload framework |
| 🧠 **Auto Framework Detection** | Deteksi otomatis: Laravel, Next.js, Nuxt, Vite, Astro, Remix, SvelteKit, Go, Python, PHP Native |
| 🔐 **Secure by Default** | Token pairing berumur pendek, header autentikasi, validasi sesi, WebView navigation policy |
| 🚇 **Remote Preview (Tunnel)** | Dukungan opsional `ngrok` & `localtunnel` untuk preview jarak jauh (opt-in) |
| 📜 **Session History** | Riwayat sesi lokal di mobile app (AsyncStorage) untuk akses cepat tanpa scan ulang |
| 🔁 **Auto Reconnect** | Deteksi koneksi terputus + tombol reconnect manual di floating control bar |
| 🛠 **Diagnostics** | Network interface listing, tunnel provider status, firewall troubleshooting per OS |

---

## 🛠️ Teknologi yang Didukung

DevGo mendukung berbagai teknologi web melalui auto-detection atau konfigurasi manual:

| Framework / Teknologi | Status | Command Default |
|---|---|---|
| **Laravel** | ✅ | `php artisan serve --host=0.0.0.0 --port=8000` |
| **PHP Native** | ✅ | `php -S 0.0.0.0:8080` |
| **Next.js** | ✅ | `npm run dev -- -H 0.0.0.0 -p 3000` |
| **Nuxt.js** | ✅ | `npm run dev -- --host 0.0.0.0 --port 3000` |
| **Vite** | ✅ | `npm run dev -- --host 0.0.0.0 --port 5173` |
| **Astro** | ✅ | `npm run dev -- --host 0.0.0.0 --port 4321` |
| **Remix** | ✅ | `npm run dev -- --host 0.0.0.0 --port 3000` |
| **SvelteKit** | ✅ | `npm run dev -- --host 0.0.0.0 --port 5173` |
| **Go** | ✅ | `go run .` (port 8080) |
| **Python** | ✅ | `python -m http.server 8000` |
| **Custom Server** | ✅ | Via `devgo.config.json` |

---

## ⚙️ Cara Kerja

```mermaid
flowchart LR
    A[Developer runs `devgo start`] --> B[CLI detects framework]
    B --> C[Starts/attaches dev server on 0.0.0.0:port]
    C --> D[Health check HTTP endpoint]
    D --> E[Discovers LAN IP]
    E --> F[Generates QR with session payload]
    F --> G[Mobile scans QR]
    G --> H[Validates payload & token]
    H --> I[Opens URL in WebView]
    I --> J[Preview active 🎉]
```

---

## 🏗️ Arsitektur Monorepo

```
devgo/
│
├── apps/
│   └── mobile/                 # Tauri v2 (Rust + Web Frontend)
│       ├── src/                # Frontend UI & QR Scanner / WebView
│       ├── src-tauri/          # Rust backend & mobile configuration
│       │   ├── src/            # Rust source files
│       │   ├── tauri.conf.json # Tauri configuration
│       │   └── Cargo.toml      # Rust dependencies
│       └── package.json
│
├── packages/
│   ├── cli/                    # Node.js CLI (TypeScript)
│   │   ├── src/
│   │   │   ├── index.ts        # Main entry: start, status, config
│   │   │   └── tunnel.ts       # Tunnel providers (ngrok, localtunnel, custom)
│   │   ├── bin/devgo.js        # Shebang entry point
│   │   └── package.json
│   │
│   ├── protocol/               # Shared types & validation
│   │   └── index.ts            # DevGoPayload, generateToken, generateSessionId
│   │
│   └── config/                 # Configuration management
│       └── index.ts            # loadConfig, validateConfig
│
├── .github/
│   └── workflows/
│       └── build-apk.yml       # EAS build Android APK + artifact upload
│
├── docs/
│   └── DevGo_PRD_v0.2.md       # Product Requirements Document
│
├── pnpm-workspace.yaml         # pnpm workspace config
├── package.json                # Root workspace config
├── README.md
└── LICENSE
```

---

## 💻 Teknologi Stack

### CLI (`packages/cli`)
| Teknologi | Versi | Kegunaan |
|---|---|---|
| Node.js | ≥18 | Runtime |
| TypeScript | 5.x | Type safety |
| Commander.js | 12.x | CLI argument parsing |
| Chalk | 4.x | Terminal colors |
| qrcode-terminal | 0.12.x | QR rendering in terminal |
| Native `os`, `http`, `child_process` | - | Network, health check, process mgmt |

### Mobile (`apps/mobile`)
| Teknologi | Versi | Kegunaan |
|---|---|---|
| Tauri v2 | 2.x | Native mobile framework (Rust + WebView) |
| Rust | 1.x | Core backend & mobile bridge |
| HTML/CSS/JS | ESNext | Mobile UI & QR Scanner / Preview |

### Shared (`packages/protocol`, `packages/config`)
- TypeScript types, validators, config parser

---

## 📦 Instalasi & Setup

### Prasyarat
- Node.js ≥ 18
- pnpm 9.x (`corepack enable && corepack prepare pnpm@9 --activate`)
- Android Studio / Xcode (untuk build native) atau Expo Go (development)

### 1. Clone & Install
```bash
git clone https://github.com/arfamuhammadfadhillah/Devgo.git
cd Devgo

# Install all workspace dependencies
pnpm install

# Build all packages
pnpm build
```

### 2. Jalankan CLI (Development)
```bash
# Dari root project
node packages/cli/bin/devgo.js --help

# Atau link global untuk development
cd packages/cli
npm link
# Sekarang bisa pakai `devgo` dari mana saja
```

### 3. Jalankan Mobile App
```bash
cd apps/mobile
pnpm install
pnpm dev        # tauri dev (desktop)
pnpm build      # tauri build
```

> Build Android APK dilakukan lewat GitHub Actions (lihat `.github/workflows/build-tauri.yml`).

---

## 🚀 Panduan Penggunaan CLI

### `devgo start` — Mulai Preview
```bash
# Auto-detect framework & start server
devgo start

# Custom port
devgo start --port 8080

# Attach ke server yang sudah jalan
devgo start --attach http://localhost:3000

# Enable secure tunnel (ngrok/localtunnel)
devgo start --tunnel localtunnel
devgo start --tunnel ngrok

# Skip diagnostics output
devgo start --no-diagnostics
```

**Opsi Lengkap:**
| Flag | Alias | Deskripsi |
|---|---|---|
| `--port` | `-p` | Port development server |
| `--host` | `-h` | Host binding (default: 0.0.0.0) |
| `--attach` | `-a` | URL server existing (skip auto-start) |
| `--tunnel` | `-t` | Tunnel provider: `ngrok`, `localtunnel`, `custom` |
| `--no-diagnostics` | - | Sembunyikan output diagnostik |

### `devgo status` — Diagnostik Jaringan & Tunnel
```bash
devgo status
```
Output:
```
🌐 Network Interfaces:
   - 192.168.1.16
   - 10.0.0.5

🚇 Tunnel Providers Status:
   - ngrok: Not Installed
     Install: npm install -g ngrok
   - localtunnel: Installed
   - custom: Installed
```

### `devgo config` — Generate Template Konfigurasi
```bash
devgo config
```
Output `devgo.config.json` template:
```json
{
  "name": "My Project",
  "framework": "laravel",
  "server": {
    "command": "php",
    "args": ["artisan", "serve", "--host=0.0.0.0", "--port=8000"],
    "port": 8000
  },
  "connection": {
    "mode": "lan",
    "tunnel": {
      "provider": "ngrok",
      "authToken": "",
      "subdomain": ""
    }
  }
}
```

---

## 📱 DevGo Mobile App

### Fitur Utama
| Screen | Fitur |
|---|---|
| **Scan** | Kamera QR scanner, permission handling, validasi payload protokol |
| **Preview** | WebView full-screen, floating animated control bar (back, reload, reconnect, close), auto-hide on tap, error banner dengan retry |
| **History** | Riwayat 10 sesi terakhir (persist via AsyncStorage), expandable list dengan timestamp & hostname, delete individual/clear all |

### Build Android APK (via GitHub Actions)
Workflow: `.github/workflows/build-tauri.yml`

```text
Trigger : push ke main/master, PR, atau manual
Build   : tauri android build --debug --apk (universal, signed debug key stabil)
Output  : devgo.apk → artifact + GitHub Releases
```

**Update tanpa uninstall:** APK selalu ditandatangani dengan `src-tauri/debug.keystore` yang sama, jadi install APK baru langsung menimpa versi lama.

**Download:** tab **Actions** → run terbaru → artifact `devgo-android-apk`, atau halaman **Releases**.

---

## 🔐 Keamanan

| Layer | Implementasi |
|---|---|
| **Transport (LAN)** | HTTP di jaringan lokal, tidak auto-expose ke internet |
| **Transport (Tunnel)** | HTTPS via ngrok/localtunnel (opt-in) |
| **Session** | Token acak 24-char, TTL 1 jam, validasi di mobile |
| **WebView** | Navigation policy: hanya origin preview yang diizinkan |
| **Headers** | `X-DevGo-Token` dikirim ke server untuk validasi backend opsional |
| **Config** | CLI tidak mengeksekusi command dari QR; command hanya dari config developer |

---

## 📝 Konfigurasi Project (`devgo.config.json`)

Letakkan di root project:

```json
{
  "name": "My Laravel App",
  "framework": "laravel",
  "server": {
    "command": "php",
    "args": ["artisan", "serve", "--host=0.0.0.0", "--port=8000"],
    "port": 8000
  },
  "connection": {
    "mode": "lan",
    "tunnel": {
      "provider": "ngrok",
      "authToken": "YOUR_NGROK_AUTHTOKEN",
      "subdomain": "my-project"
    }
  }
}
```

**Field:**
| Field | Required | Deskripsi |
|---|---|---|
| `name` | ❌ | Nama project (display di mobile) |
| `framework` | ❌ | Override auto-detection |
| `server.command` | ✅* | Command untuk start server |
| `server.args` | ✅* | Array argumen command |
| `server.port` | ✅* | Port yang dibuka server |
| `connection.mode` | ❌ | `lan` \| `tunnel` (default: `lan`) |
| `connection.tunnel.provider` | ❌ | `ngrok` \| `localtunnel` \| `custom` |
| `connection.tunnel.authToken` | ❌ | Auth token ngrok |
| `connection.tunnel.subdomain` | ❌ | Subdomain custom (ngrok/localtunnel) |
| `connection.tunnel.customUrl` | ❌ | URL tunnel eksternal (provider: custom) |

*Required jika `framework` tidak terdeteksi otomatis.

---

## 🛠️ Development Workflow

### Menambah Framework Baru
1. Edit `packages/cli/src/index.ts` → fungsi `detectFramework()`
2. Tambah cek `package.json` dependencies & default command
3. Rebuild: `pnpm --filter @devgo/cli build`

### Menambah Tunnel Provider
1. Buat class baru extend `BaseTunnelProvider` di `packages/cli/src/tunnel.ts`
2. Implementasikan `start()`, `isInstalled()`, `installCommand()`
3. Daftarkan di `getTunnelProvider()`

### Mobile UI Changes
- UI vanilla HTML/CSS/JS di `apps/mobile/src` (tanpa framework berat).
- Styling di `styles.css`; animasi **CSS-only** (view transition, pulse, spinner, stagger) — ringan & hormati `prefers-reduced-motion`.
- QR scanner memakai plugin resmi `@tauri-apps/plugin-barcode-scanner` via `window.__TAURI__.barcodeScanner`.

### Testing
```bash
# Type check all packages
pnpm build

# Mobile type check
cd apps/mobile && npx tsc --noEmit

# Lint (if configured)
cd apps/mobile && npx @expo/agent-cli lint
```

---

## 📦 CI/CD Pipeline

### GitHub Actions (`.github/workflows/build-apk.yml`)
- Trigger: push/PR ke `main`, `workflow_dispatch`
- Steps: checkout → setup Node/pnpm/EAS → install → `eas build --platform android --profile preview` → upload artifact
- Artifact: `devgo-android-apk` (retensi default GitHub)

### Extend untuk iOS / Production
```yaml
# Tambah job build-ios dengan --platform ios
# Tambah job submit dengan `eas submit` (butuh Apple/Google credentials)
```

---

## 🗺️ Roadmap Status

| Phase | Status | Deskripsi |
|---|---|---|
| **Phase 1** — CLI & LAN Preview | ✅ **Done** | Framework detection, server mgmt, QR generation, network discovery |
| **Phase 2** — Mobile MVP | ✅ **Done** | Expo + RN, QR scanner, WebView, animated controls, session history |
| **Phase 3** — Developer Experience | ✅ **Done** | Reconnect, history, diagnostics, extended framework support |
| **Phase 4** — Remote Preview | ✅ **Done** | ngrok/localtunnel integration, token auth, expiry, revocation |
| **Phase 5** — Advanced Features | 🔄 Planned | Multi-session, device preview, network diagnostics, viewport settings |
| **Phase 6** — Release & Distribution | 🔄 Partial | CI + GitHub Releases + stable signing ✅; npm publish & store ⏳ |

---

## 🤝 Kontribusi

Kontribusi terbuka untuk semua developer.

1. Fork repository
2. Buat branch: `git checkout -b feature/nama-fitur`
3. Commit dengan pesan jelas (conventional commits preferred)
4. Push & buat Pull Request

```bash
git clone https://github.com/arfamuhammadfadhillah/Devgo.git
cd Devgo
git checkout -b feature/awesome-feature
```

---

## 📄 Lisensi

MIT License — lihat file [LICENSE](LICENSE) untuk detail.

---

<div align="center">

### DevGo

**Code locally. Preview anywhere.**

Built with ❤️ for developers, by Arfa.

<sub>v0.1.0 — Active development. Star ⭐ jika project ini bermanfaat!</sub>

</div>