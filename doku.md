# Dokumentasi Teknis & Log Perubahan — Mind Log

> **Mind Log** (sebelumnya *DevLog Vault*) adalah sistem catatan developer & ruang pikir terstruktur (*personal & public engineering notebook*) yang menggabungkan publikasi ramah SEO (*Googlebot-ready*) dengan brankas rahasia terenkripsi di sisi klien (*partial client-side encryption*). Nama situs, palet warna, dan jumlah catatan per halaman dapat dikustomisasi langsung oleh admin melalui menu **Tampilan & Config** maupun `public/config.js`.

---

## 1. Struktur Direktori Proyek

```text
mind-log/
├── .github/
│   └── workflows/
│       └── deploy.yml              # GitHub Actions otomatis build & deploy ke GitHub Pages
├── public/
│   ├── 404.html                    # Fallback SPA routing khusus GitHub Pages
│   ├── ads.txt                     # Template deklarasi Authorized Digital Sellers Google AdSense
│   ├── config.js                   # File konfigurasi pusat (atau bootstrap minimal 6 baris untuk Mode B D1)
│   ├── robots.txt                  # Aturan crawler Googlebot/Bingbot
│   └── sitemap.xml                 # Peta situs awal (beranda, 5 halaman legal, dan catatan publik)
├── scripts/
│   └── generate-seo.mjs            # Generator sitemap.xml & robots.txt saat build dari folder content/notes
├── src/
│   ├── components/
│   │   ├── AdminDashboard.tsx      # Editor Room: daftar catatan, editor, statistik, AdSense & Legal, pemilih palet & config
│   │   ├── AdminLoginModal.tsx     # Gerbang autentikasi Editor Room (GitHub PAT / D1 Secret / Passphrase SHA-256)
│   │   ├── AdSenseComplianceTab.tsx # Audit kesiapan AdSense riil, formulir identitas legal/Publisher ID, & generator ads.txt
│   │   ├── CookieConsentBanner.tsx # Banner pemberitahuan cookie privasi (persetujuan disimpan di localStorage)
│   │   ├── GuideView.tsx           # Halaman ringkasan arsitektur & demo gembok di dalam aplikasi
│   │   ├── LegalPagesView.tsx      # 5 halaman wajib AdSense: Tentang, Kebijakan Privasi, Syarat & Ketentuan, Disclaimer, Kontak
│   │   ├── LockedBlockCard.tsx     # Kartu interaktif pembuka blok terenkripsi (dekripsi lokal di memori)
│   │   ├── Navbar.tsx              # Header 3-zona responsif (Desktop & Mobile)
│   │   ├── NoteDetailView.tsx      # Halaman baca catatan, segmen publik + gembok, Prev/Next & Related by Tags
│   │   ├── NoteEditor.tsx          # GUI editorial: Smart Paste WA/AI, upload WebP, & tombol kunci gembok
│   │   ├── NoteListView.tsx        # Beranda publik bersih: pencarian instan (judul/ringkasan/#tag), pengurutan, daftar judul+ringkasan, & paginasi
│   │   ├── SeoInspectorView.tsx    # Halaman inspeksi JSON-LD aktif & pengunduh sitemap.xml/robots.txt
│   │   ├── ShareBar.tsx            # Panel ikon bagikan halaman ke WhatsApp, Telegram, X, Instagram, dan Facebook
│   │   └── TagArchiveView.tsx      # Direktori pengelompokan catatan berdasarkan tag
│   ├── lib/
│   │   ├── storage/
│   │   │   └── adapter.ts          # Abstraksi StorageAdapter (Local Preview, GitHub Contents API, Cloudflare D1)
│   │   ├── adsense.ts              # Validasi Publisher ID, generator ads.txt, injeksi script publik, & audit prasyarat AdSense
│   │   ├── config.ts               # Pembaca window.DEVLOG_CONFIG + override lokal, default legal otomatis, & deteksi baseUrl
│   │   ├── crypto.ts               # Engine kriptografi Web Crypto API (PBKDF2 + AES-GCM 256-bit & hash passphrase Editor Room)
│   │   ├── i18n.ts                 # Helper dwibahasa (id-ID default / en-US), kode hreflang, og:locale, & penukar boilerplate aman
│   │   ├── imageCompressor.ts      # Kompresor gambar sisi klien menggunakan Canvas API ke format WebP
│   │   ├── markdown.ts             # Parser YAML frontmatter, splitter blok :::locked, & sanitasi DOMPurify
│   │   ├── palettes.ts             # Definisi 13 palet warna adaptif & helper penerapan tema ke DOM
│   │   ├── seedNotes.ts            # 6 catatan contoh awal dengan blok terenkripsi AES-GCM asli
│   │   ├── seo.ts                  # Mesin Auto-SEO (<html lang>, hreflang, og:locale, Canonical, & JSON-LD inLanguage)
│   │   └── smartPaste.ts           # Konverter otomatis teks WhatsApp & output LLM (Gemini/ChatGPT/Grok)
│   ├── types/
│   │   └── note.ts                 # Definisi tipe TypeScript (Note, AdSenseConfig, ThemePaletteId, DevLogConfig, dll.)
│   ├── App.tsx                     # Router SPA, orkestrasi state, Auto-SEO, AdSense head injector, & Cookie Banner
│   ├── index.css                   # Konfigurasi Tailwind CSS v4, CSS variables 13 palet warna, & tipografi Markdown
│   └── main.tsx                    # Entry point React
├── index.html                      # Kerangka HTML utama, Google Fonts, pemuat public/config.js, & anti-FOUC tema/palet
├── metadata.json                   # Metadata identitas aplikasi
├── package.json                    # Daftar dependensi (marked, dompurify, lucide-react, React, Vite, Tailwind)
├── schema.sql                      # Skema 5 tabel SQLite Cloudflare D1 (notes, images, page_views, auth_rate_limits, site_config)
├── worker.js                       # Cloudflare Worker API lengkap (CRUD, config live D1, anti-brute-force, anti-flood, sitemap, ads.txt)
├── vite.config.ts                  # Konfigurasi bundler Vite (relative base './' agar kompatibel GitHub Pages)
├── doku.md                         # Dokumentasi teknis & changelog (file ini)
└── doku.install.md                 # Panduan instalasi & deploy ramah pemula (langkah demi langkah)
```

---

## 2. Arsitektur & Penjelasan Alur Teknis

### A. Partial Client-Side Encryption (`src/lib/crypto.ts` & `src/components/LockedBlockCard.tsx`)

Mind Log mengenkripsi **hanya bagian tertentu** yang dibungkus penanda blok khusus di dalam Markdown:

```markdown
:::locked{id="sec-1" hint="API Key Staging" v="1"}
ENC_V1:<base64_salt>:<base64_iv>:<base64_ciphertext>
:::
```

1. **Derivasi Kunci (`PBKDF2`)**: `window.crypto.subtle.deriveKey` dengan hash **SHA-256**, **210.000 iterasi**, dan **16 byte *salt* acak**.
2. **Enkripsi Simetris (`AES-GCM 256-bit`)**: Menggunakan **12 byte IV acak** per blok.
3. **Isolasi Memori Browser**: Hasil dekripsi hanya disimpan di *React component state* sementara, tidak pernah ditulis ke `localStorage` atau dikirim ke server.

---

### B. Sistem 13 Palet Warna Adaptif & Logo Header CSS (`src/lib/palettes.ts`, `src/index.css`, `src/components/Navbar.tsx`)

Setiap palet dapat dipakai dengan **dasar putih bersih (`BG Putih` / `light`)** maupun **dasar gelap (`BG Gelap` / `dark`)** langsung dari masing-masing kartu palet di tab **Tampilan & Config** maupun lewat `site.paletteMode` di `public/config.js`. Atribut `data-palette` dan class `.dark` pada `<html>` mengatur variabel CSS (`--ml-canvas`, `--ml-surface`, `--ml-accent`, `--ml-accent-hover`, `--ml-accent-text`, `--ml-cta-bg`, `--ml-logo-accent-1`, `--ml-logo-accent-2`):

- **Logo Header CSS Murni (`site.logoStyle` & `site.logoSlogan`)**:
  - **`auto` (Auto Mengikuti Tema Palet — Default)**: Otomatis memilih karakter tipografi, pseudo-elemen `::before / ::after`, border, dan 2 warna aksen utama palet: *Profesional & Modern* (wordmark geometris), *Geeky* (monospace `>_` + badge hijau fosfor), *Macho & 7 Edisi Iron Maiden* (tipografi tegas + split bar industrial/metalik dual-aksen), serta *Feminist & Youthful* (editorial dengan titik warna & garis gradien lembut).
  - **Pilihan Manual**: `modern-tech` (*Modern Tech*), `terminal-badge` (*Terminal / Dev Badge*), `saas-gradient` (*Clean SaaS Gradient*), dan `editorial-minimalist` (*Editorial Minimalist*).
  - **Slogan Opsional (`site.logoSlogan`)**: Ditampilkan tepat di bawah logo utama (`~0.7rem` muted kontras di BG Putih & BG Gelap) saat diisi, dan disembunyikan otomatis saat kosong.

| Kategori | ID Palet | Nama & Karakter / Kode Warna |
| :--- | :--- | :--- |
| Umum | `professional` | **Profesional (Cobalt & Slate)** — Dokumentasi teknik & kerja korporat |
| Umum | `geeky` | **Geeky (Terminal Emerald)** — Nuansa terminal Unix & editor kode |
| Umum | `macho` | **Macho (Carbon & Rust)** — Industrial tegas arang & tembaga |
| Umum | `feminist` | **Editorial Plum (Rosewood)** — Hangat, anggun, dan berkarakter |
| Umum | `modern` | **Modern (Obsidian Indigo)** — Minimalis studio desain kontemporer |
| Umum | `youthful` | **Youthful (Sunlit Teal)** — Segar & energik untuk kreator dan mahasiswa |
| Iron Maiden | `somewhere-in-time` | **Somewhere in Time** (`#141923, #3B5875, #7D8C9B, #C82828, #E66423, #F0C832, #5C3A28`) |
| Iron Maiden | `seventh-son` | **Seventh Son of a Seventh Son** (`#0C1A3E, #1D4B8F, #4682B4, #8FB8DE, #E6F2FA, #D92B2B, #F27979`) |
| Iron Maiden | `powerslave` | **Powerslave** (`#0D1B3E, #1E408A, #6E4726, #B87D3B, #E8B84B, #F7E26B, #45A2D6`) |
| Iron Maiden | `live-after-death` | **Live After Death** (`#0B132B, #1C2E59, #3B2854, #8CE043, #F2F0A1, #E5B822, #5C3D28`) |
| Iron Maiden | `the-trooper` | **The Trooper** (`#C92127, #1B2D59, #5C7699, #D9E1E8, #EAB338, #3D291D, #D6BA96`) |
| Iron Maiden | `final-frontier` | **The Final Frontier** (`#0B0E17, #1D3557, #2B6777, #70C1B3, #8A1C1C, #D92B2B, #D8E2DC`) |
| Iron Maiden | `dance-of-death` | **Dance of Death** (`#0E0D12, #7A1922, #C84B63, #D9B6A3, #5A5C66, #D4D6DC, #9E7B4F`) |

---

### C. Hero & Paginasi Frontpage (`src/components/NoteListView.tsx`)

- **3 Elemen Hero Beranda yang Dapat Dikustomisasi Live**:
  1. **Baris Info Hero (`site.showHeroKicker` & `site.heroKicker`)**: Baris kecil di atas judul utama. Bila `heroKicker` kosong (`""`), menampilkan label mode penyimpanan & enkripsi otomatis; bila diisi, menampilkan teks kustom Anda secara *live*; dan bila `showHeroKicker: false` (lewat checkbox di **Editor Room → Tampilan & Config**), baris ini disembunyikan penuh.
  2. **Judul Utama Beranda (`site.title`)**: Nama brand/judul besar `<h1>` di beranda.
  3. **Subjudul Beranda (`site.description`)**: Deskripsi ringkas di bawah judul utama sekaligus *meta description* SEO default.
- Jumlah catatan per halaman dikontrol oleh `site.notesPerPage` di `public/config.js` atau di menu **Tampilan & Config** Admin (pilihan `3`, `5`, `8`, `10`, `15`; bawaan `5`).
- `NoteListView` secara otomatis me-reset halaman aktif kembali ke **Halaman 1** setiap kali kata kunci pencarian, filter tag, filter gembok, atau urutan diubah.
- Navigasi halaman menyediakan tombol **Sebelumnya**, nomor halaman cerdas (`1`, `2`, `…`, `N`), **Berikutnya**, serta penghitung rentang catatan aktif.

---

### D. Pemisahan Segmen, Smart Paste, Auto-SEO & Kompresi WebP

- **Sanitasi & Pemisahan (`src/lib/markdown.ts`)**: `splitContentSegments()` memisahkan blok `:::locked:::` sebelum `marked.parse()` dan `DOMPurify.sanitize()` berjalan.
- **Smart Paste (`src/lib/smartPaste.ts`)**: Deteksi otomatis format WhatsApp (`*bold*`, `_italic_`, `~strike~`, timestamp forward) dan pembersihan output LLM (`zero-width space`, label `Copy code`, penutup fence terpotong).
- **Auto-SEO & Dwibahasa (`src/lib/seo.ts`, `src/lib/i18n.ts`)**: Editor dapat memilih bahasa seluruh situs antara **Bahasa Indonesia (`id-ID`, Default)** atau **English (`en-US`)** di **Editor Room → Tampilan & Config** maupun `site.language` pada `public/config.js`. Pilihan ini otomatis mengatur `<html lang="id|en">` (termasuk pre-paint di `index.html`), `<link rel="alternate" hreflang="id|en">` + `x-default` pada halaman publik terindeks (dihapus pada halaman `noindex`), `<meta property="og:locale" content="id_ID|en_US">`, skema **JSON-LD (`inLanguage`)**, seluruh navigasi/UI pembaca, serta ke-5 halaman legal Google AdSense (dengan `resolveLocalizedBoilerplate` yang hanya menukar teks bawaan tanpa menimpa kustomisasi manual).
- **Kompresi WebP (`src/lib/imageCompressor.ts`)**: Mengecilkan gambar hingga lebar maksimal `1440px` dan ukuran `< 450 KB` di sisi klien menggunakan Canvas API.
- **Dual Storage Adapter (`src/lib/storage/adapter.ts`)**: Mendukung Mode A (`GitHub Contents API`), Mode B (`Cloudflare D1 + Worker`), dan fallback penyimpanan browser lokal untuk pratinjau instan.

### E. Kepatuhan & Kesiapan Pengajuan Google AdSense (`src/lib/adsense.ts`, `LegalPagesView.tsx`, `AdSenseComplianceTab.tsx`)

- **5 Halaman Legal & Kepercayaan Wajib (`/?view=about|privacy|terms|disclaimer|contact`)**: Dibuat otomatis dari data situs dan pengelola, tertaut jelas pada footer publik, serta otomatis masuk ke `sitemap.xml` (baik statis maupun dinamis di `worker.js`). Halaman **Kebijakan Privasi** sudah menyertakan klausul cookie periklanan Google AdSense & tautan opt-out `adssettings.google.com`.
- **Injeksi Skrip Verifikasi Aman (`syncAdSenseHeadTags`)**: Menyuntikkan `<meta name="google-adsense-account">` dan skrip resmi `pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-...` **hanya** pada halaman publik yang boleh diindeks (otomatis dilepas di Editor Room dan catatan berstatus `draft`).
- **Audit Kesiapan Riil & Isian Default Otomatis**: Tab **AdSense & Legal** di Editor Room memeriksa 7 prasyarat faktual (halaman legal, validitas email kontak, target jumlah artikel >= 12–15, rata-rata kedalaman kata publik >= 300 kata, cookie banner, domain kustom TLD, serta validitas Publisher ID / `ads.txt`) dan menyediakan formulir yang sudah terisi nilai default cerdas.
- **Generator `ads.txt` & Worker Route**: Mendukung unduhan/salin/commit langsung `public/ads.txt` via GitHub API dan menyajikan `GET /ads.txt` secara dinamis di `worker.js` via `env.ADSENSE_PUBLISHER_ID`.

### F. Pemisahan Repo Open-Source vs Data Pribadi (2 Metode Aman)

Karena aturan GitHub tidak mengizinkan *fork* repo milik akun sendiri dan *fork* dari repo *Public* tidak bisa diubah menjadi *Private*, pemilik proyek yang ingin membagikan kode secara gratis sekaligus memakainya untuk catatan pribadi disarankan memilih salah satu dari 2 pola berikut:
1. **Metode 1 — Template Repository (Mode A):** Jadikan repo bersih sebagai **Template repository** (*Public*), lalu buat repo kedua via **"Use this template"** yang diset **Private** saat di-deploy lewat **Cloudflare Pages** (sehingga file Markdown & *draft* pribadi tetap tertutup).
2. **Metode 2 — 1 Repo Public + Database Privat (Mode B):** Pertahankan 1 repo *Public* untuk kode frontend, sementara seluruh catatan, gambar WebP, dan blok tergembok disimpan di **Cloudflare D1** privat.
- Pada kedua metode, segmen `:::locked:::` (`ENC_V1:...`) tetap terenkripsi **AES-GCM 256-bit** dengan kunci di luar repositori; pastikan token **GitHub PAT** dan **`ADMIN_SECRET`** tidak pernah di-*commit* ke `public/config.js`.

### G. Perlakuan `public/config.js` pada Proyek Open Source & Saat Repo Di-Fork

File `public/config.js` adalah berkas JavaScript statis yang di-*bundle*/disalin langsung ke `dist/config.js` dan dimuat di `<head>` (`index.html`) sebagai `window.DEVLOG_CONFIG`. Karena sifatnya sebagai berkas statis di dalam repositori Git, **orang lain yang melakukan *fork* atau *clone* akan mewarisi isi `public/config.js` apa adanya sesuai kondisi terakhir di repositori asal**.

#### 1. Apakah `public/config.js` Bisa Otomatis Menyesuaikan Konteks Orang Lain?

**Sebagian kecil BISA otomatis (khusus untuk field yang dikosongkan `""`), namun sebagian besar TIDAK BISA otomatis penuh tanpa penyesuaian dari pemilik *fork*:**

| Kelompok Field di `public/config.js` | Status Penyesuaian Otomatis | Penjelasan Teknis (`src/lib/config.ts` & `src/lib/storage/adapter.ts`) |
| :--- | :--- | :--- |
| `site.baseUrl` | **Otomatis (jika `""`)** | Jika bernilai `""`, otomatis mendeteksi `window.location.origin` (termasuk subpath `username.github.io/nama-repo` pada GitHub Pages). Jika sudah diisi domain tertentu, domain itu yang dipakai. |
| `adsense.contactEmail`, `adsense.contactPhone`, `adsense.legalEntityName` | **Otomatis (jika `""`)** | Jika `contactEmail` kosong `""`, dibentuk otomatis menjadi `halo@<domain-aktif>` (atau `redaksi@mindlog.example.com` di localhost/github.io/pages.dev). Jika `contactPhone` kosong, mengambil `site.footerWhatsapp`. Jika `legalEntityName` kosong, membentuk `"<site.title> (<site.author>)"`. **Jika sudah terisi nilai pemilik asal, tidak akan ditimpa otomatis.** |
| Teks *boilerplate* (`heroTitle`, `description`, `aboutBio`, `contactNote`) | **Otomatis bahasa saja (jika masih default)** | `resolveLocalizedBoilerplate()` menukar teks ke `id-ID`/`en-US` hanya jika nilainya sama persis dengan konstanta default di `src/lib/i18n.ts`. Jika sudah dikustomisasi pemilik asal, teks tersebut ikut terbawa ke repo hasil *fork*. |
| `storageMode`, `d1.workerUrl`, `github.owner`, `github.repo` | **TIDAK otomatis** | Aplikasi statis di browser tidak dapat menebak URL Cloudflare Worker baru atau nama akun/repo GitHub milik pengguna lain. Jika `public/config.js` hasil *fork* masih menunjuk ke `d1.workerUrl` milik pemilik repo asal, browser akan memanggil Worker asal tersebut (terblokir CORS jika `ALLOWED_ORIGIN` ketat, atau membaca artikel/config D1 publik milik pemilik asal jika `ALLOWED_ORIGIN: "*"`), sementara pemilik *fork* tidak bisa login menulis karena tidak memiliki `ADMIN_SECRET` Worker asal. |
| `site.title`, `site.logoText`, `site.author`, `site.palette`, `site.footerCopyright`, `site.footerWhatsapp`, `adsense.publisherId` | **TIDAK otomatis** | Identitas brand, nama penulis, kontak WhatsApp, serta ID AdSense bersifat personal dan selalu mengikuti isi `public/config.js` (atau override yang tersimpan di backend masing-masing). |

#### 2. Urutan Prioritas Penggabungan Konfigurasi di Runtime

Saat aplikasi berjalan (`getRuntimeConfig()`), konfigurasi digabungkan dengan urutan prioritas dari tertinggi ke terendah:
1. **`localStorage` (`devlog_runtime_config_override`)** — perubahan langsung di browser admin saat menyunting di **Editor Room → Tampilan & Config** (otomatis disinkronkan ke backend saat login; untuk pengunjung publik di Mode B, nilai live dari D1 diprioritaskan agar tidak tertimpa cache lama).
2. **Cache / Konfigurasi Remote (`devlog_remote_config_cache`)** — dimuat otomatis saat aplikasi dibuka dari **`GET /api/config`** (tabel `site_config` di Cloudflare D1 milik Mode B, ikut dibaca oleh skrip pre-hydration `index.html` untuk mencegah kedipan tema/palet) atau dari file **`public/config.js` di repo GitHub** (Mode A).
3. **Environment Variables Build (`VITE_STORAGE_MODE`, `VITE_D1_WORKER_URL`) & Statis `window.DEVLOG_CONFIG` (`public/config.js`)** — nilai bootstrap awal saat *initial page load*.
4. **`DEFAULT_CONFIG` (`src/lib/config.ts`)** — nilai fallback bawaan aplikasi.

#### 3. Mode D1 Mandiri (Tanpa Perlu Commit `public/config.js` ke GitHub Lagi)

Khusus pengguna **Mode B (Cloudflare D1 + Worker)**, seluruh pengaturan tampilan (`site.*`: judul, palet warna, mode Terang/Gelap, gaya & font Logo, slogan, tema Hero & font, 10 slot Banner Rotator, footer, bahasa) serta `adsense.*` kini tersimpan penuh di tabel **`site_config`** database D1:
- **Bootstrap cukup sekali saja:** `public/config.js` di GitHub cukup berisi 6 baris minimal (`storageMode: "d1"` dan `d1.workerUrl`), atau cukup pasang Environment Variables `VITE_STORAGE_MODE=d1` & `VITE_D1_WORKER_URL` di Cloudflare Pages tanpa menyentuh `public/config.js`.
- **Migrasi otomatis saat tabel kosong:** Saat admin D1 login pertama kali dengan `ADMIN_SECRET` dan tabel `site_config` D1 masih kosong, aplikasi otomatis menyalin konfigurasi aktif ke D1.
- **Tanpa rebuild Cloudflare Pages / commit GitHub:** Semua perubahan di Editor Room langsung tersimpan ke D1 via `POST /api/config` dan langsung aktif untuk seluruh pengunjung global via `GET /api/config`.
- **Bagian 8 Editor Room:** Menyediakan sakelar **Bootstrap Minimal D1 (Rekomendasi)** vs **Backup Lengkap** serta tombol 1-klik **Simpan Semua Config ke D1 Sekarang**.

#### 4. Alur yang Benar untuk Maintainer Open Source vs Pengguna yang Mem-Fork

- **Untuk Pemilik Repo Open Source (Maintainer):**
  - Sebelum merilis repo *Public* untuk di-*fork* orang lain, pertahankan `public/config.js` pada branch utama tetap bersih/generik (`storageMode: "github"`, `github.owner: ""`, `github.repo: ""`, `d1.workerUrl: ""`, `site.baseUrl: ""`, `adsense.contactEmail: ""`, `adsense.legalEntityName: ""`, nama netral `"Mind Log"`).
  - Simpan konfigurasi & data produksi pribadi Anda di **repo Template Private terpisah** (Metode 1), atau simpan kustomisasi tampilan pribadi pada tabel `site_config` di **Cloudflare D1 pribadi** Anda (Metode 2) dengan `public/config.js` minimal (atau Env Var Cloudflare Pages) di deployment pribadi Anda.
- **Untuk Pengguna Lain yang Mem-Fork & Menginstal:**
  1. **Langkah wajib pertama setelah Fork:** Buka `public/config.js`, putuskan koneksi ke backend pemilik asal dengan mengubah `storageMode` + mengisi `github.owner`/`github.repo` (Mode A) **atau** cukup mengisi bootstrap minimal `storageMode: "d1"` + `d1.workerUrl` milik Worker Anda sendiri (Mode B — atau pakai Env Var `VITE_STORAGE_MODE` & `VITE_D1_WORKER_URL` di Cloudflare Pages).
  2. **Setelah deploy & login ke Editor Room:** Gunakan **Tampilan & Config → Save Config** di header bar. Pada Mode A (login GitHub PAT), aplikasi otomatis meng-*commit* pembaruan ke `public/config.js` di repo *fork* Anda; pada Mode B (login `ADMIN_SECRET`), aplikasi otomatis menyimpan seluruh `site` dan `adsense` ke tabel `site_config` di database D1 Anda sehingga Anda **tidak perlu** memperbarui `public/config.js` di GitHub lagi.

#### 5. Auto-Sync `public/config.js` di Dev Preview vs Panel `<> Code` IDE & Produksi

- **Di Dev Preview Lokal (`npm run dev` / `vite.config.ts`):**
  - Middleware khusus dev (`POST /__dev/write-config-js`, hanya aktif saat `apply: 'serve'` dan tidak ikut ter-build ke produksi) otomatis menulis isi kotak **8. Bootstrap / Salin ke `public/config.js`** secara atomik ke file `public/config.js` di disk setiap kali konfigurasi diubah dari GUI, saat tombol **Save Config** diklik, maupun saat halaman preview memuat *override* `localStorage` yang sudah ada.
  - Di kotak 8 tersedia tombol **Tulis ke `public/config.js`** (mode dev) serta **Unduh `config.js`** dan **Salin `config.js`** (tersedia di semua mode).
- **Mengapa Panel `<> Code` (IDE Cloud) Bisa Terlihat Berbeda dengan GUI Preview:**
  - Pada IDE berbasis cloud (seperti **Google AI Studio Build**), panel **`<> Code`** dan *snapshot* ekspor kode membaca *snapshot* workspace cloud yang umumnya hanya diperbarui saat agen AI mengedit file atau saat berkas disunting langsung di tab **`<> Code`**—**bukan** saat aplikasi preview menulis ke disk container di latar belakang.
  - **Solusi praktis sebelum deploy/commit:** di Mode B D1 Anda cukup memakai bootstrap minimal sekali saja; di Mode A gunakan tombol **Unduh `config.js`** atau **Salin `config.js`** dari kotak 8 bila ingin meng-*commit* versi lengkap ke GitHub.
- **Di Produksi (GitHub Pages / Cloudflare Pages):**
  - Endpoint `/__dev/write-config-js` tidak ada di hasil build statis `dist/`. Pembaruan permanen dilakukan otomatis lewat **GitHub API commit** (Mode A saat login GitHub PAT) atau langsung ke tabel **`site_config` Cloudflare D1** (Mode B saat login `ADMIN_SECRET`).

---

## 3. Changelog / Riwayat Perubahan Kode

| Versi | Tanggal | Ringkasan Perubahan | File Terkait |
| :--- | :--- | :--- | :--- |
| `v1.7.0` | 2026-12-10 | Memindahkan pengelolaan konfigurasi Mode B (**Cloudflare D1**) secara penuh ke tabel `site_config` agar tidak bergantung pada commit ulang `public/config.js` ke GitHub: melengkapi sanitasi `worker.js` (`logoFont`, `logoSloganLayout`, `logoSloganFont`, `logoWordmarkMode`, dan 10 slot `bannerRotator`), membaca cache D1 (`devlog_remote_config_cache`) di skrip pre-hydration `index.html` anti-FOUC, mendukung env var opsional `VITE_STORAGE_MODE` & `VITE_D1_WORKER_URL`, migrasi otomatis ke D1 saat `site_config` kosong, serta opsi **Bootstrap Minimal D1** + tombol **Simpan Semua Config ke D1 Sekarang** di Editor Room (beserta 20 tema Hero baru). | `worker.js`, `index.html`, `src/lib/config.ts`, `src/App.tsx`, `src/components/AdminDashboard.tsx`, `src/components/AdSenseComplianceTab.tsx`, `.env.example`, `doku.md`, `doku.install.md`, `doku.install.cloudflare-d1.md`, `doku.install.model-lain.md` |
| `v1.6.3` | 2026-12-10 | Menambahkan **auto-sync `public/config.js`** di mode dev (`POST /__dev/write-config-js` atomik di `vite.config.ts`, `syncWorkspaceConfigJs()` di `src/lib/config.ts`, sinkronisasi otomatis override `localStorage` di `App.tsx`, tombol **Tulis ke `public/config.js`** & **Unduh `config.js`** di kotak 7), tombol aksi kontekstual pada sticky header Editor Room (`Navbar.tsx`), serta dokumentasi lengkap perlakuan `public/config.js` pada repo *fork* & IDE cloud. | `vite.config.ts`, `src/lib/config.ts`, `src/App.tsx`, `src/components/AdminDashboard.tsx`, `src/components/Navbar.tsx`, `src/components/NoteEditor.tsx`, `doku.md`, `doku.install.md`, `doku.install.github-pages.md`, `doku.install.cloudflare-d1.md` |
| `v1.6.2` | 2026-12-08 | Menambahkan **menu shortcut navigasi cepat di bagian atas dan bawah** tab **Tampilan & Config** (`AdminDashboard.tsx`) untuk melompat langsung ke masing-masing bagian pengaturan (*1. Palet Warna, 2. Bahasa & Mode, 3. Brand & Logo, 4. Hero & Footer, 5. Repo & Password, 6. Salin config.js*) serta tombol **Atas / Bawah** dengan *smooth scroll* dan offset header (`scroll-mt-24`). | `src/components/AdminDashboard.tsx`, `doku.md`, `doku.install.md` |
| `v1.6.1` | 2026-12-08 | Menjadikan ke-3 elemen Hero Beranda (`NoteListView.tsx`) dapat dikustomisasi penuh secara *live* dari **Editor Room → Tampilan & Config** dan `public/config.js`: menambahkan kontrol **Tampilkan Baris Info Hero** (`site.showHeroKicker`) untuk menyembunyikan baris status kecil di atas judul, input **Teks Kustom Baris Info Hero** (`site.heroKicker`) dengan fallback otomatis saat kosong, serta pembaruan *live* untuk **Judul Situs** (`site.title`) dan **Deskripsi Situs** (`site.description`). | `src/types/note.ts`, `src/lib/config.ts`, `src/components/NoteListView.tsx`, `src/components/AdminDashboard.tsx`, `public/config.js`, `doku.md`, `doku.install.md` |
| `v1.6.0` | 2026-12-08 | Menambahkan opsi **Bahasa Website (`id-ID` default / `en-US`)** di **Editor Room → Tampilan & Config** (`site.language` di `public/config.js`) yang otomatis mengubah tag teknis `<html lang>`, `<link rel="alternate" hreflang="id\|en">` + `x-default`, `og:locale`, **JSON-LD (`inLanguage`)**, seluruh navigasi & komponen UI publik, banner cookie, audit kesiapan AdSense, serta seluruh 5 halaman wajib Google AdSense (*About, Privacy Policy, Terms & Conditions, Disclaimer, Contact*) secara *live*. | `src/lib/i18n.ts`, `src/types/note.ts`, `src/lib/config.ts`, `src/lib/seo.ts`, `src/lib/adsense.ts`, `src/components/LegalPagesView.tsx`, `src/components/AdminDashboard.tsx`, `src/components/AdSenseComplianceTab.tsx`, `src/components/Navbar.tsx`, `src/components/NoteListView.tsx`, `src/components/NoteDetailView.tsx`, `src/components/TagArchiveView.tsx`, `src/components/GuideView.tsx`, `src/components/SeoInspectorView.tsx`, `src/components/ShareBar.tsx`, `src/components/CookieConsentBanner.tsx`, `src/components/LockedBlockCard.tsx`, `src/components/AdminLoginModal.tsx`, `src/App.tsx`, `index.html`, `public/config.js`, `doku.md`, `doku.install.md` |
| `v1.5.1` | 2026-12-08 | Menambahkan panduan **2 Metode Pemisahan Repo Open-Source vs Data Pribadi** (*Template Repository* untuk Mode A dan *1 Repo Public + Cloudflare D1 Privat* untuk Mode B) beserta checklist keamanan blok gembok `:::locked:::` di dokumentasi. | `doku.md`, `doku.install.md` |
| `v1.5.0` | 2026-12-08 | Mengintegrasikan sistem **logo header CSS murni** (`site.logoStyle` & `site.logoSlogan`) di tab **Tampilan & Config** yang terhubung langsung dengan ke-13 palet warna adaptif (*Auto Mengikuti Tema Palet*, *Modern Tech*, *Terminal / Dev Badge*, *Clean SaaS Gradient*, *Editorial Minimalist*), lengkap dengan pembaruan live saat mengetik judul, mengganti slogan, memilih gaya logo, atau menukar palet Light/Dark. | `src/types/note.ts`, `src/lib/palettes.ts`, `src/lib/config.ts`, `src/index.css`, `src/components/Navbar.tsx`, `src/components/AdminDashboard.tsx`, `src/App.tsx`, `public/config.js`, `doku.md`, `doku.install.md` |
| `v1.4.0` | 2026-12-08 | Mitigasi keamanan **Editor Room** terhadap **brute force** dan **DDoS Layer-7**: peningkatan hash password lokal ke **PBKDF2-HMAC-SHA256 210.000 iterasi + salt** (min. 8 karakter), *lockout* progresif di dialog login, pembatasan klaim password lokal saat GitHub PAT aktif, tabel `auth_rate_limits` di `schema.sql`, serta *rate limiting* IP (`429`), *anti-flood* penulisan `page_views`, batas ukuran payload JSON (`413`), validasi slug, dan penegakan ketat `ALLOWED_ORIGIN` (`403`) di `worker.js`. | `src/lib/crypto.ts`, `src/lib/storage/adapter.ts`, `src/components/AdminLoginModal.tsx`, `src/components/AdminDashboard.tsx`, `schema.sql`, `worker.js`, `doku.md`, `doku.install.md` |
| `v1.3.9` | 2026-12-08 | Mengganti seluruh istilah antarmuka **Panel Admin** / **Admin Mode** menjadi **Editor Room** pada navbar, menu mobile, header ruang editorial, dialog autentikasi, panduan, metadata SEO, starter notes, serta dokumentasi. | `src/components/Navbar.tsx`, `src/components/AdminDashboard.tsx`, `src/components/AdminLoginModal.tsx`, `src/components/GuideView.tsx`, `src/components/AdSenseComplianceTab.tsx`, `src/components/LegalPagesView.tsx`, `src/App.tsx`, `src/lib/seo.ts`, `src/lib/adsense.ts`, `src/lib/seedNotes.ts`, `public/config.js`, `public/robots.txt`, `public/ads.txt`, `doku.md`, `doku.install.md` |
| `v1.3.8` | 2026-12-08 | Menyederhanakan form pencarian beranda (`NoteListView.tsx`) dengan menghapus opsi filter **Berisi Gembok**, serta membersihkan tiap *island* artikel di beranda dari metadata tanggal, lama membaca, breadcrumb tag, dan jumlah bagian terkunci sehingga hanya menampilkan judul dan ringkasan artikel secara rapi. | `src/components/NoteListView.tsx`, `doku.md`, `doku.install.md` |
| `v1.3.7` | 2026-12-08 | Merapikan beranda (`NoteListView.tsx`) agar **default bersih tanpa deretan hashtag terpajang** di bawah form pencarian sehingga fokus tetap ke daftar catatan; seluruh hashtag tetap dapat dicari langsung di kolom pencarian (termasuk awalan `#tag`) dan direktori tag lengkap tersedia di menu **Arsip Tag**. | `src/components/NoteListView.tsx`, `doku.md`, `doku.install.md` |
| `v1.3.6` | 2026-12-08 | Menambahkan komponen **ShareBar** berisi 5 ikon bagikan halaman (**WhatsApp, Telegram, X, Instagram, dan Facebook**) di setiap halaman publik (Beranda, Detail Catatan, Arsip Tag, Tentang, Kebijakan Privasi, Syarat & Ketentuan, Disclaimer, Kontak, Panduan Deploy, dan Sitemap & JSON-LD), termasuk salin otomatis tautan + judul saat membagikan ke Instagram. | `src/components/ShareBar.tsx`, `src/components/NoteDetailView.tsx`, `src/App.tsx`, `doku.md`, `doku.install.md` |
| `v1.3.5` | 2026-12-08 | Mengubah tampilan tautan `wa.me` di **footer** menjadi **ikon WhatsApp yang dapat diklik saja** (tanpa teks nomor di footer), sekaligus menjadikan nomor `site.footerWhatsapp` (`+628986886061`) sebagai **default nomor telepon/WhatsApp resmi** (`adsense.contactPhone`) di seluruh halaman prasyarat AdSense (*Tentang, Kebijakan Privasi, Syarat & Ketentuan, Disclaimer, Kontak*) dan form **AdSense & Legal**. | `src/types/note.ts`, `src/lib/config.ts`, `src/lib/adsense.ts`, `src/App.tsx`, `src/components/AdminDashboard.tsx`, `src/components/AdSenseComplianceTab.tsx`, `src/components/LegalPagesView.tsx`, `public/config.js`, `doku.md`, `doku.install.md` |
| `v1.3.4` | 2026-12-08 | Menambahkan pengaturan **Footer Copyright** dengan tahun berjalan otomatis (default `Pak Proyek`) diikuti tautan **WhatsApp `wa.me`** (default `+628986886061`) yang dapat diubah admin di tab **Tampilan & Config** dan `public/config.js`. | `src/types/note.ts`, `src/lib/config.ts`, `src/components/AdminDashboard.tsx`, `src/App.tsx`, `public/config.js`, `doku.md`, `doku.install.md` |
| `v1.3.3` | 2026-12-08 | Menggayakan tombol dan panel **hamburger menu** (`Navbar.tsx`) mengikuti palet warna aktif pilihan admin dengan **warna dasar latar berlawanan** (panel gelap beraksen palet saat halaman berlatar putih, dan panel putih beraksen palet saat halaman berlatar gelap) via variabel `--ml-inv-*`. | `src/index.css`, `src/components/Navbar.tsx`, `doku.md`, `doku.install.md` |
| `v1.3.2` | 2026-12-08 | Merapikan navigasi atas (`Navbar.tsx`) dengan memindahkan **Panduan Deploy** dan **SEO & Sitemap** agar hanya tampil di bagian bawah halaman (footer), serta menampilkan navigasi pembaca publik (*Catatan, Arsip Tag, Tentang, Kontak*) di header atas. | `src/components/Navbar.tsx`, `doku.md`, `doku.install.md` |
| `v1.3.1` | 2026-12-08 | Menambahkan tombol pilihan **BG Putih (Light)** vs **BG Gelap (Dark)** langsung di **masing-masing kartu dari ke-13 palet warna** pada panel Admin, menyetel seluruh mode Terang ke warna dasar putih (`#FFFFFF`), menambahkan konfigurasi bawaan `site.paletteMode` di `public/config.js` & `index.html`, serta menyinkronkan permukaan header dan footer dengan palet aktif. | `src/types/note.ts`, `src/lib/palettes.ts`, `src/lib/config.ts`, `src/index.css`, `src/components/AdminDashboard.tsx`, `src/components/Navbar.tsx`, `src/App.tsx`, `public/config.js`, `index.html`, `doku.md`, `doku.install.md` |
| `v1.3.0` | 2026-12-08 | Menambahkan kesiapan & kepatuhan penuh **Google AdSense**: 5 halaman wajib (*Tentang, Kebijakan Privasi dengan klausul AdSense/DART, Syarat & Ketentuan, Disclaimer, Kontak*), banner pemberitahuan cookie (`CookieConsentBanner`), tab admin **AdSense & Legal** dengan audit prasyarat riil + formulir data otomatis/manual, injeksi aman skrip verifikasi & meta `google-adsense-account` khusus halaman publik, generator & endpoint `ads.txt`, serta pembaruan `sitemap.xml` statis & Worker. | `src/types/note.ts`, `src/lib/config.ts`, `src/lib/adsense.ts`, `src/lib/seo.ts`, `src/lib/storage/adapter.ts`, `src/components/LegalPagesView.tsx`, `src/components/CookieConsentBanner.tsx`, `src/components/AdSenseComplianceTab.tsx`, `src/components/AdminDashboard.tsx`, `src/components/Navbar.tsx`, `src/App.tsx`, `public/config.js`, `public/ads.txt`, `public/sitemap.xml`, `scripts/generate-seo.mjs`, `worker.js`, `doku.md`, `doku.install.md` |
| `v1.2.0` | 2026-12-08 | Menambahkan 7 palet warna adaptif edisi sampul album **Iron Maiden** (*Somewhere in Time, Seventh Son of a Seventh Son, Powerslave, Live After Death, The Trooper, The Final Frontier, Dance of Death*) lengkap dengan pratinjau seluruh kode hex di panel Admin dan dukungan Light/Dark Mode. | `src/types/note.ts`, `src/lib/palettes.ts`, `src/index.css`, `src/components/AdminDashboard.tsx`, `public/config.js`, `doku.md`, `doku.install.md` |
| `v1.1.0` | 2026-12-08 | Mengganti nama bawaan aplikasi menjadi **Mind Log** (tetap dapat dikustomisasi admin); menambahkan navigasi **paginasi frontpage** lengkap dengan pengaturan `notesPerPage` (`3/5/8/10/15`); menambahkan **6 pilihan palet warna adaptif** (*Profesional, Geeky, Macho, Feminist/Editorial Plum, Modern, Youthful*) di panel Admin untuk Light & Dark Mode; memperbarui starter notes menjadi 6 catatan agar paginasi langsung terlihat. | `public/config.js`, `index.html`, `src/index.css`, `src/types/note.ts`, `src/lib/config.ts`, `src/lib/palettes.ts`, `src/lib/seedNotes.ts`, `src/lib/seo.ts`, `src/lib/storage/adapter.ts`, `src/components/Navbar.tsx`, `src/components/NoteListView.tsx`, `src/components/NoteDetailView.tsx`, `src/components/TagArchiveView.tsx`, `src/components/GuideView.tsx`, `src/components/AdminDashboard.tsx`, `src/App.tsx`, `public/404.html`, `public/sitemap.xml`, `worker.js`, `schema.sql`, `.github/workflows/deploy.yml` |
| `v1.0.0` | 2026-12-08 | Rilis awal lengkap aplikasi catatan developer: arsitektur penyimpanan ganda (GitHub Repo Only & Cloudflare D1 + Worker), enkripsi parsial Web Crypto PBKDF2 + AES-GCM 256-bit, editorial GUI dengan Smart Paste WA & AI, kompresi gambar WebP sisi klien, Auto-SEO JSON-LD `TechArticle`, generator sitemap/robots, dashboard crawler bot, serta dokumentasi `doku.md` dan `doku.install.md`. | Struktur awal repositori |
