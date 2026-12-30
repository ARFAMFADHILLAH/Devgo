# DevGo — Product Requirements Document (PRD)

**Versi:** 0.3.0  
**Status:** Active (implementation in progress)  
**Tanggal:** 30 Desember 2026 (rev. 30 Desember 2026)  
**Tagline:** *Code locally. Preview anywhere.*

## 1. Ringkasan Produk

DevGo adalah platform developer tool untuk melakukan preview aplikasi web yang berjalan di komputer lokal langsung pada perangkat Android dan iOS melalui QR Code.

Developer menjalankan CLI DevGo dari direktori proyek. DevGo mendeteksi framework atau konfigurasi proyek, menjalankan atau menghubungkan ke development server, menemukan alamat jaringan yang dapat dijangkau smartphone, lalu menghasilkan QR Code. Aplikasi DevGo Mobile memindai QR tersebut dan menampilkan aplikasi web melalui WebView.

Server aplikasi tetap berjalan di laptop. Smartphone bertindak sebagai client dan tidak perlu menjalankan PHP, Node.js, atau runtime framework web.

**Fokus produk:** preview aplikasi web di perangkat mobile. DevGo bukan framework UI, bukan platform untuk membangun aplikasi native, dan bukan pengganti langsung Flutter atau Dart.

## 2. Masalah yang Ingin Diselesaikan

Developer sering perlu menguji tampilan dan perilaku aplikasi web pada perangkat fisik. Proses manual biasanya mengharuskan developer mencari IP lokal, memastikan server menerima koneksi dari jaringan, mengetik URL pada smartphone, dan mengulang proses tersebut untuk setiap proyek.

DevGo menyederhanakan alur tersebut: jalankan satu perintah, pindai QR Code, lalu preview proyek di smartphone.

## 3. Visi dan Prinsip Produk

Menjadi cara yang sederhana, cepat, dan aman untuk membuka development server lokal pada perangkat mobile, tanpa konfigurasi jaringan manual yang merepotkan.

1. **Lightweight:** CLI memiliki dependensi dan penggunaan resource yang terukur.
2. **Fast:** pairing melalui QR Code dengan langkah minimal.
3. **Framework-agnostic:** mendukung berbagai framework dan server web.
4. **Cross-platform:** CLI untuk Windows, Linux, dan macOS; aplikasi mobile untuk Android dan iOS.
5. **Secure by default:** server tidak diekspos ke internet tanpa persetujuan developer.
6. **Developer-friendly:** konfigurasi umum dapat dideteksi otomatis, tetapi tetap dapat diubah.

## 4. Tujuan dan Bukan Tujuan

### Tujuan
- Menyediakan CLI `devgo` untuk memulai atau menghubungkan preview server.
- Menampilkan QR Code yang dapat dipindai aplikasi DevGo Mobile.
- Membuka proyek web pada perangkat Android dan iOS.
- Mendukung koneksi LAN/Wi-Fi pada jaringan yang sama.
- Menyediakan mekanisme keamanan untuk sesi preview.
- Mendukung framework web populer melalui adapter atau konfigurasi server.
- Menyediakan pesan error dan panduan troubleshooting.

### Bukan tujuan
- Menggantikan Flutter, Dart, React Native, atau framework native.
- Mengompilasi proyek web menjadi aplikasi Android/iOS.
- Menjalankan PHP, Node.js, atau runtime backend di smartphone.
- Menjadi browser umum untuk penggunaan internet sehari-hari.
- Menjadi hosting production atau deployment platform.
- Mengekspos development server ke internet secara otomatis.
- Menyediakan cloud dashboard pada MVP.

## 5. Target Pengguna

**Persona utama:** web developer yang menggunakan PHP Native, Laravel, React, Next.js, Vue, Nuxt, Vite, atau server web lain dan ingin melihat hasilnya pada smartphone fisik.

Kebutuhan pengguna:
- Memulai preview tanpa mengingat alamat IP laptop.
- Membuka proyek dengan cepat melalui QR Code.
- Menguji layout responsif dan interaksi pada perangkat nyata.
- Melakukan preview tanpa mengubah proses development yang sudah ada.
- Mengetahui penyebab jika perangkat tidak dapat terhubung.

## 6. Platform dan Teknologi

| Komponen | Teknologi awal | Keterangan |
|---|---|---|
| CLI | Node.js + TypeScript | Tool pada komputer developer |
| CLI commands | Commander | Parsing perintah dan opsi |
| Terminal UI | Chalk | Output terminal |
| QR Code | qrcode-terminal | Menampilkan QR di terminal |
| Mobile app | Tauri v2 (Rust + Web) | Aplikasi Android dan iOS berforma tinggi |
| QR scanner | Tauri Mobile Plugin / Web API | Membaca QR Code |
| Web preview | Tauri WebView | Menampilkan aplikasi web |
| Shared protocol | TypeScript package | Skema sesi dan payload QR |
| LAN discovery | Node.js network interfaces | Menemukan kandidat IPv4 |
| Remote access | Secure tunnel provider | Opsional pada fase lanjutan |

Teknologi dapat berubah selama implementasi jika ditemukan pilihan yang lebih stabil atau ringan.

## 7. Ruang Lingkup Framework

DevGo tidak perlu mengintegrasikan runtime khusus untuk setiap framework. DevGo mengelola development server yang disediakan proyek.

**Target dukungan:**
- PHP Native
- Laravel
- React
- Next.js
- Vue.js
- Nuxt.js
- Vite
- Server web lain melalui konfigurasi custom

### Strategi deteksi
CLI memeriksa file dan metadata proyek, misalnya:
- `artisan` untuk Laravel.
- `package.json` untuk proyek JavaScript/TypeScript.
- Dependency dan script pada `package.json` untuk mengenali Next.js, Vite, Nuxt, dan framework terkait.
- `index.php` atau konfigurasi custom untuk PHP Native.

Deteksi otomatis harus dapat ditinjau developer. Jika ada beberapa kemungkinan atau konfigurasi tidak jelas, CLI meminta pilihan atau menggunakan konfigurasi proyek, bukan menebak secara diam-diam.

### Ketentuan server
- Laravel dapat menggunakan `php artisan serve` dengan host yang dapat diakses LAN.
- PHP Native dapat menggunakan PHP built-in server dengan document root yang sesuai.
- Proyek JavaScript menggunakan script server dari proyek atau konfigurasi DevGo.
- Port harus dapat dikonfigurasi dan konflik port harus ditangani.
- DevGo harus memeriksa kesiapan HTTP server sebelum menampilkan QR Code.

## 8. Pengalaman Pengguna Utama

### Alur MVP
1. Developer menginstal Node.js dan CLI DevGo.
2. Developer membuka terminal pada direktori proyek.
3. Developer menjalankan `devgo start`.
4. CLI mendeteksi framework atau membaca konfigurasi proyek.
5. CLI menjalankan server atau menawarkan mode attach ke server yang sudah berjalan.
6. CLI menunggu sampai server merespons health check.
7. CLI memilih alamat jaringan yang dapat dijangkau perangkat mobile.
8. CLI membuat sesi preview dan menampilkan QR Code.
9. Developer membuka DevGo Mobile lalu memindai QR Code.
10. Aplikasi memvalidasi payload dan koneksi, kemudian membuka URL dalam WebView.
11. Developer dapat mengakhiri sesi dari CLI atau aplikasi.

Contoh:

```bash
cd ~/Projects/my-laravel-app
devgo start
```

Opsi yang direncanakan:

```bash
devgo start --port 8000
devgo start --host 0.0.0.0
devgo start --attach http://localhost:3000
devgo stop
devgo status
devgo --version
```

Opsi di atas merupakan rancangan awal; nama dan perilaku final ditentukan saat implementasi.

## 9. Persyaratan Fungsional

### 9.1 CLI

- **FR-CLI-01 Deteksi proyek:** mengenali tipe proyek berdasarkan file dan metadata.
- **FR-CLI-02 Start server:** menjalankan development server dengan command dan argumen yang ditentukan.
- **FR-CLI-03 Attach server:** menggunakan server yang sudah berjalan tanpa menjalankan proses server kedua.
- **FR-CLI-04 Server readiness:** melakukan pemeriksaan HTTP sampai server siap atau timeout. Event proses berhasil dibuat bukan bukti server sudah siap.
- **FR-CLI-05 Port handling:** mendukung port kustom dan mendeteksi konflik.
- **FR-CLI-06 Network discovery:** menemukan kandidat IPv4 LAN, menghindari loopback, dan mempertimbangkan beberapa adapter, VPN, serta interface virtual.
- **FR-CLI-07 QR generation:** menghasilkan QR Code berisi payload sesi.
- **FR-CLI-08 Process lifecycle:** menangani SIGINT/SIGTERM dan tidak meninggalkan proses yatim sebisa mungkin.
- **FR-CLI-09 Diagnostics:** menjelaskan kegagalan start server, port terpakai, IP tidak ditemukan, atau perangkat tidak dapat menjangkau host.

### 9.2 DevGo Mobile

- **FR-MOB-01 QR scanning:** memindai QR Code setelah izin kamera diberikan.
- **FR-MOB-02 Payload validation:** memvalidasi versi payload, tipe sesi, URL, dan informasi keamanan.
- **FR-MOB-03 Web preview:** menampilkan URL preview di WebView.
- **FR-MOB-04 Navigation policy:** membatasi navigasi ke origin preview yang diizinkan secara default.
- **FR-MOB-05 Connection errors:** menampilkan status dan petunjuk jika server tidak dapat dijangkau.
- **FR-MOB-06 Session controls:** pengguna dapat kembali ke scanner atau menutup sesi.
- **FR-MOB-07 Platform support:** dirancang untuk Android dan iOS serta diuji pada perangkat fisik.

### 9.3 Konfigurasi proyek

DevGo dapat mendukung file opsional `devgo.config.json` pada root proyek.

Contoh:

```json
{
  "name": "Website Laravel",
  "framework": "laravel",
  "server": {
    "command": "php",
    "args": [
      "artisan",
      "serve",
      "--host=0.0.0.0",
      "--port=8000"
    ],
    "port": 8000
  },
  "connection": {
    "mode": "lan"
  }
}
```

Konfigurasi harus divalidasi. Command yang dijalankan berasal dari konfigurasi developer dan tidak boleh dibentuk dari input QR Code yang tidak tepercaya.

## 10. QR Code dan Sesi Koneksi

QR Code berisi informasi minimum yang dibutuhkan untuk memulai sesi. QR Code tidak boleh membawa password, secret jangka panjang, atau informasi sensitif proyek.

Contoh konseptual payload:

```json
{
  "version": 1,
  "type": "devgo-connection",
  "sessionId": "short-lived-session-id",
  "url": "http://192.168.1.10:8000",
  "token": "short-lived-pairing-token",
  "expiresAt": "2026-12-30T10:00:00+07:00"
}
```

Ketentuan:
- Token memiliki masa berlaku singkat.
- Sesi dapat dicabut atau diakhiri.
- Token tidak digunakan sebagai kredensial permanen.
- Aplikasi memvalidasi skema dan URL sebelum membuka koneksi.
- Format payload final dan mekanisme autentikasi ditetapkan sebelum rilis publik.
- HTTP pada LAN memiliki keterbatasan enkripsi; dokumentasi harus menjelaskan model ancaman dan opsi pengamanan.

## 11. Keamanan dan Privasi

- Mode LAN tidak otomatis membuat server dapat diakses dari internet.
- Remote tunnel harus opt-in pada fase berikutnya.
- Aplikasi tidak membuka URL sembarang dari QR Code tanpa validasi.
- CLI tidak mengeksekusi command yang berasal dari QR Code.
- Pairing token harus singkat masa berlakunya dan dapat dicabut.
- WebView menerapkan kebijakan navigasi yang ketat.
- Path lokal, environment variables, secret, dan isi file proyek tidak dikirim ke layanan cloud.
- Log menghindari pencatatan token dan data sensitif.
- Izin kamera diminta hanya ketika scanner digunakan.

## 12. Persyaratan Non-Fungsional

| Area | Persyaratan |
|---|---|
| Performa | CLI startup cepat dan tidak melakukan pekerjaan latar belakang yang tidak diperlukan |
| Resource | Penggunaan CPU/RAM dijaga tetap rendah |
| Reliabilitas | Readiness dan koneksi memiliki timeout serta error handling |
| Kompatibilitas | Windows, Linux, macOS; Android dan iOS |
| Maintainability | Adapter framework dan protocol dipisahkan dari command utama |
| Usability | Pesan terminal dan layar mobile mudah dipahami |
| Security | Validasi URL, token sesi, pembatasan WebView, remote access opt-in |

Target angka performa ditentukan melalui benchmark MVP pada perangkat dan proyek nyata.

## 13. Arsitektur Tingkat Tinggi

```text
devgo/
├── apps/
│   └── mobile/             # Tauri v2 (Rust + Web Frontend)
├── packages/
│   ├── cli/                # Node.js + TypeScript
│   ├── protocol/           # QR schema dan session types
│   └── config/             # Validasi dan konfigurasi bersama
├── docs/
├── examples/
├── .github/
│   └── workflows/
├── package.json
├── pnpm-workspace.yaml
├── README.md
├── PRD.md
└── LICENSE
```

Dashboard dan cloud service tidak termasuk MVP. Struktur dapat diperluas setelah kebutuhan produk tervalidasi.

**Tanggung jawab komponen:**

- **CLI:** deteksi proyek, start/attach server, health check, network discovery, session creation, QR output, process lifecycle, diagnostics.
- **Mobile:** QR scanner, payload validation, WebView preview, session state, error UI.
- **Protocol:** definisi payload QR, versi protokol, dan aturan validasi data sesi.

## 14. Roadmap

### Phase 1 — CLI + LAN Preview
- Bootstrap monorepo.
- Implementasi `devgo start`.
- Deteksi Laravel, PHP Native, dan Next.js/Vite.
- Start dan attach mode.
- Health check server.
- Port handling dan network discovery.
- QR Code dengan payload versi awal.
- Pengujian Windows, Linux, dan macOS.

### Phase 2 — Mobile MVP
- Bootstrap **Tauri v2 (Rust + WebView)** — *teknologi final, menggantikan rencana awal Expo/React Native.*
- QR scanner (plugin `tauri-plugin-barcode-scanner`) dan validasi payload.
- WebView preview.
- Error, loading, reconnect, dan close session.
- Pengujian Android pada perangkat fisik; iOS masih menunggu build & perangkat uji.

### Phase 3 — Developer Experience
- Live reload/reconnect yang andal.
- Session history lokal.
- Diagnostics yang lebih baik.
- Dukungan framework tambahan.
- Konfigurasi proyek yang lebih lengkap.

### Phase 4 — Remote Preview
- Secure tunnel yang opt-in.
- Pairing dan autentikasi.
- Expiry dan revocation.
- Dokumentasi risiko dan kontrol akses.

### Phase 5 — Advanced Features
- Multiple project sessions.
- Pengaturan viewport dan device preview.
- Network diagnostics.
- Pengelolaan sesi yang lebih lengkap.

### Phase 6 — Release & Distribution
- CI build APK (debug, signed dengan stable key) via GitHub Actions.
- Distribusi APK melalui **GitHub Releases** (update-in-place tanpa uninstall).
- Animasi UI yang ringan dan user-friendly (CSS-first).
- Publikasi `@devgo/cli` ke npm dan submission Google Play / App Store (masih rencana).

Urutan roadmap dapat berubah berdasarkan hasil pengujian dan masukan developer.

## 14.1 Status Implementasi (rev. 0.3.0)

| Phase | Status | Catatan |
|---|---|---|
| 1 — CLI + LAN Preview | ✅ Selesai | start/attach, deteksi framework, health check, QR, network discovery |
| 2 — Mobile MVP | ✅ Selesai (Android) | Tauri v2, QR scanner, WebView, history, kontrol. iOS belum diuji |
| 3 — Developer Experience | ⚠️ Sebagian | history + reconnect ada; diagnostics mobile & live-reload andal belum |
| 4 — Remote Preview | ✅ Selesai | tunnel ngrok/localtunnel/custom, token, expiry |
| 5 — Advanced Features | ❌ Belum | multi-session, viewport, network diagnostics |
| 6 — Release & Distribution | ⚠️ Sebagian | GitHub Releases + signing ada; npm publish & store belum |

**Belum dijalankan / terbuka:** automated tests (unit/integration), build & uji iOS, multi-session, viewport settings, publikasi npm & store.

## 15. Kriteria Keberhasilan MVP

MVP dianggap berhasil apabila:
1. Developer dapat menjalankan CLI dari direktori proyek yang didukung.
2. CLI dapat menjalankan atau attach ke server dan menunggu sampai server siap.
3. QR Code dapat dipindai oleh DevGo Mobile.
4. Perangkat Android dapat membuka proyek melalui LAN.
5. Navigasi dasar dan interaksi halaman bekerja pada WebView.
6. Error koneksi ditampilkan dengan jelas.
7. Developer dapat mengakhiri sesi dan proses server yang dikelola DevGo dihentikan dengan benar.
8. Aplikasi menolak payload QR yang tidak valid.
9. Mode LAN tidak membuka server ke internet secara otomatis.

Dukungan iOS termasuk target produk; kelulusan MVP lintas platform memerlukan pengujian pada perangkat iOS fisik juga.

## 16. Strategi Pengujian

- Unit test untuk deteksi framework, parsing konfigurasi, dan validasi payload.
- Integration test untuk start/attach server dan readiness check.
- Test port conflict dan process shutdown.
- Test network discovery pada perangkat dengan beberapa network interface.
- Test QR scanning pada Android dan iOS.
- Test WebView untuk navigasi, reload, error, cookie/local storage, dan WebSocket.
- Test keamanan untuk malformed QR, URL scheme berbahaya, dan navigasi lintas origin.
- Manual test pada Wi-Fi rumah/kantor dan hotspot.

## 17. Risiko dan Mitigasi

| Risiko | Mitigasi |
|---|---|
| IP laptop berubah | Buat ulang sesi/QR dan sediakan diagnostics |
| Banyak network adapter | Tampilkan kandidat interface dan sediakan pilihan manual |
| Firewall memblokir koneksi | Berikan instruksi firewall sesuai OS |
| Server belum siap saat QR tampil | Gunakan HTTP readiness polling |
| Framework punya command berbeda | Gunakan adapter dan custom config |
| WebView tidak sama dengan browser penuh | Dokumentasikan batasan dan sediakan opsi browser eksternal |
| QR disalahgunakan | Validasi payload, token singkat, dan kebijakan URL |
| Remote tunnel mengekspos proyek | Opt-in, autentikasi, expiry, dan revocation |

## 18. Distribusi dan Instalasi

### CLI

Target instalasi setelah package dirilis:

```bash
npm install -g @devgo/cli
devgo --version
```

Untuk pengembangan lokal sebelum publikasi package:

```bash
pnpm install
pnpm --filter @devgo/cli build
```

Nama package `@devgo/cli` merupakan target penamaan dan belum berarti package sudah dipublikasikan.

### Mobile
- Android: distribusi melalui build APK (GitHub Actions + GitHub Releases) dan, setelah siap, Google Play.
- iOS: distribusi melalui build iOS dan, setelah siap, App Store.
- Aplikasi dibangun dengan **Tauri v2 (Rust + WebView)**; pengembangan lokal menggunakan `tauri android dev/build`.

## 19. Metrik Produk

- Waktu dari menjalankan CLI sampai QR siap.
- Tingkat keberhasilan pairing QR.
- Waktu dari scan sampai halaman tampil.
- Persentase sesi gagal karena masalah jaringan.
- Jumlah framework dan konfigurasi yang berhasil digunakan.
- Crash/error rate aplikasi mobile.
- Feedback developer terkait kemudahan penggunaan.

Telemetry, jika kelak diterapkan, harus transparan, minimal, dan dapat dikendalikan pengguna.

## 20. Keputusan yang Masih Terbuka

1. Protokol pairing final untuk mode LAN.
2. Apakah sesi LAN memerlukan token pada setiap request atau mekanisme pairing awal.
3. Kebijakan HTTPS dan sertifikat untuk LAN.
4. Strategi pemilihan network interface dan fallback manual.
5. Cara mendeteksi serta menjalankan package manager pada proyek JavaScript.
6. Perilaku cookie, WebSocket, dan hot reload pada WebView.
7. Provider secure tunnel untuk fase remote preview.
8. Minimum OS dan versi runtime yang akan didukung.

## 21. Definition of Done

Sebuah fitur dinyatakan selesai jika:
- Kebutuhan dan perilakunya terdokumentasi.
- Implementasi memiliki error handling.
- Test yang relevan lulus.
- Tidak menimbulkan regresi pada platform yang didukung.
- Keamanan dan privasi telah ditinjau sesuai risiko fitur.
- Instruksi penggunaan dan troubleshooting diperbarui.

---

## Ringkasan Arah Produk

**DevGo adalah developer tool untuk menghubungkan development server web lokal ke perangkat Android dan iOS melalui QR Code.** Laptop tetap menjalankan aplikasi dan backend; smartphone menampilkan aplikasi melalui WebView. Produk memprioritaskan pengalaman preview yang ringan, cepat, lintas framework, dan aman.

DevGo tidak bertujuan menggantikan Flutter/Dart sebagai framework aplikasi native. DevGo menyelesaikan masalah yang lebih spesifik: membuat preview aplikasi web pada perangkat fisik menjadi semudah menjalankan satu perintah dan memindai QR Code.
