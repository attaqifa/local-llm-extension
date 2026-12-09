# Baca Halaman

![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4?logo=googlechrome&logoColor=white)
![Chrome 116+](https://img.shields.io/badge/Chrome-116%2B-4285F4?logo=googlechrome&logoColor=white)
![Edge](https://img.shields.io/badge/Edge-supported-0078D7?logo=microsoftedge&logoColor=white)
![Ollama](https://img.shields.io/badge/LLM-Ollama%20lokal-000000?logo=ollama&logoColor=white)
![Version](https://img.shields.io/badge/version-0.2.0-blue)

Ekstensi Chrome dan Edge yang membuka panel samping untuk **meringkas, menjelaskan, menerjemahkan, dan menjawab pertanyaan tentang halaman web** memakai model bahasa yang berjalan **lokal** lewat [Ollama](https://ollama.com). Teks halaman dan gambar tidak dikirim ke server pihak ketiga; semua permintaan hanya menuju `http://127.0.0.1:11434`.

Model bawaan `gemma4:e4b` juga bisa membaca tulisan pada gambar di halaman, screenshot yang ditempel, dan file gambar lokal.

## Daftar isi

- [Fitur](#fitur)
- [Persyaratan](#persyaratan)
- [Instalasi](#instalasi)
- [Penggunaan](#penggunaan)
- [Privasi](#privasi)
- [Pemecahan masalah](#pemecahan-masalah)
- [Pengembangan](#pengembangan)
- [Struktur proyek](#struktur-proyek)
- [Rancangan dan roadmap](#rancangan-dan-roadmap)
- [Lisensi](#lisensi)

## Fitur

- **Panel samping** yang terbuka dari ikon toolbar atau shortcut **Alt+Shift+G**, tanpa menutupi halaman sumber.
- **Baca tab otomatis** — mendahulukan teks yang diblok, lalu mengambil isi utama atau teks halaman yang dirender.
- **Percakapan** — kirim pertanyaan atau instruksi ke Ollama, dengan atau tanpa sumber.
- **Pindai gambar** — memindai satu gambar relevan secara otomatis, membaca screenshot yang ditempel (**Ctrl+V**), atau membuka PNG/JPEG/WebP (maks. 20 MB).
- **Kelola sumber** — tinjau dan koreksi hasil bacaan, tambah teks manual atau file TXT/Markdown.
- **Mode Privat** — menyembunyikan judul halaman, sumber, dan riwayat. Draf tersamarkan saat tidak sedang diedit, dan jawaban tampil hanya saat diminta.
- **Bekerja offline** setelah Ollama dan model terpasang.
- **Tanpa build step** — HTML, CSS, dan modul JavaScript murni.

## Persyaratan

| Komponen | Versi / catatan |
| --- | --- |
| OS | Windows 10/11 (panduan izin di bawah khusus Windows) |
| Browser | Chrome 116+ atau Microsoft Edge |
| [Ollama](https://ollama.com/download/windows) | Berjalan di `127.0.0.1:11434` |
| Model | `gemma4:e4b` (disarankan; mendukung gambar) atau model lokal lain |

## Instalasi

### 1. Pasang Ollama dan unduh model

1. Unduh dan jalankan installer [Ollama untuk Windows](https://ollama.com/download/windows), lalu buka **Ollama** dari Start Menu.
2. Jika belum punya model percakapan lokal, unduh model pilihanmu dari [katalog Ollama](https://ollama.com/search?c=local). Contoh di PowerShell:

   ```powershell
   ollama pull gemma4:e4b
   ollama list
   ```

[Ollama di Windows](https://docs.ollama.com/windows) · [Gemma 4 E4B](https://ollama.com/library/gemma4:e4b)

### 2. Muat ekstensi di Chrome atau Edge

1. Clone repositori ini, atau pilih **Code → Download ZIP** lalu ekstrak.

   ```powershell
   git clone https://github.com/attaqifa/local-llm-extension.git
   ```

2. Buka `chrome://extensions` (Chrome) atau `edge://extensions` (Edge).
3. Aktifkan **Developer mode**.
4. Klik **Load unpacked** dan pilih subfolder **`extension/`** (yang berisi `manifest.json`).
5. Salin **ID** ekstensi dari kartu **Baca Halaman** (atau dari **Details**). Sematkan ikonnya lewat menu puzzle agar mudah dibuka.

[Panduan Chrome](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked) · [Panduan Edge](https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/extension-sideloading)

### 3. Izinkan ekstensi mengakses Ollama

Ollama hanya menerima permintaan dari *origin* yang diizinkan. Tambahkan origin ekstensi ke variabel lingkungan `OLLAMA_ORIGINS` (sekali saja). Alamat lengkapnya juga bisa disalin dari **Pengaturan** di panel. [Dokumentasi origin Ollama](https://docs.ollama.com/faq#how-can-i-allow-additional-web-origins-to-access-ollama)

1. Keluar dari Ollama lewat ikon tray (atau **Ctrl+C** jika menjalankan `ollama serve`).
2. Buka **Edit environment variables for your account** dari Start Menu.
3. Di **User variables**, buat atau edit variabel berikut:

   | Kolom | Isi |
   | --- | --- |
   | Variable name | `OLLAMA_ORIGINS` |
   | Variable value | `chrome-extension://ID_EKSTENSI` |

   Ganti `ID_EKSTENSI` dengan ID dari langkah 2, tanpa garis miring di akhir. Jika variabel sudah ada, tambahkan nilai baru dengan pemisah koma tanpa spasi (misalnya ID Chrome dan Edge yang berbeda).

4. Klik **OK**, lalu buka lagi **Ollama** dari Start Menu.

Atau lewat PowerShell (menimpa nilai lama):

```powershell
[Environment]::SetEnvironmentVariable("OLLAMA_ORIGINS", "chrome-extension://ID_EKSTENSI", "User")
```

Ulangi langkah ini hanya jika ID ekstensi berubah.

### 4. Cek sambungan

1. Buka halaman web berisi teks, lalu klik ikon **Baca Halaman** atau tekan **Alt+Shift+G**.
2. Panel otomatis memakai satu-satunya model percakapan lokal yang kompatibel. Buka **Pengaturan** untuk memilih model lain atau melihat apakah model mendukung gambar. Setelah memasang model baru, klik **Cek ulang**.

## Penggunaan

### Bertanya tentang halaman

1. Buka panel dari tab yang ingin dibaca. Jika kamu memblok teks, panel mengambil bagian itu. Jika tidak, panel mengambil isi utama halaman atau teks yang dirender. Untuk memperbarui hasil setelah mengubah seleksi, klik **Sumber → Pindai ulang**.
   Saat pindah tab, klik **Pindai tab aktif** di sidebar. Untuk tab yang belum bisa diakses, Chrome menawarkan izin tambahan lewat **Izinkan akses situs**.
2. Di **Percakapan**, ketik pertanyaan atau instruksi, lalu klik **Kirim** atau tekan **Enter** (**Shift+Enter** untuk baris baru). Kirim tanpa mengetik untuk meringkas sumber, melanjutkan percakapan tanpa sumber, atau memulai percakapan baru.

### Membaca gambar

| Cara | Langkah |
| --- | --- |
| Gambar di halaman | Dipindai otomatis jika tidak ada teks yang diblok dan ada gambar relevan yang terlihat utuh. Gunakan **Sumber → Pindai ulang** untuk mencoba lagi. |
| Screenshot / file | **Sumber → Tambah sumber**, tempel dengan **Ctrl+V** atau pilih file PNG/JPEG/WebP, lalu **Baca gambar**. |

Klik judul sumber gambar untuk memeriksa atau mengoreksi hasilnya. Pertanyaan berikutnya memakai teks yang sudah dikoreksi.

### Mode Privat

Aktifkan **Samarkan percakapan** di **Pengaturan → Tampilan**, atau tekan **Alt+Shift+P** saat panel fokus. Tulis dan kirim pesan seperti biasa. Draf menghilang saat kolom pesan kehilangan fokus dan tampil lagi saat kamu kembali mengeditnya.

Klik **Lihat jawaban** untuk membacanya. Tutup lagi dengan **Tutup jawaban** atau **Esc**. Pratinjau juga tertutup setelah 30 detik, saat berganti tampilan panel, atau saat berpindah tab atau jendela.

Ollama tetap memproses pesan dan sumber yang dipilih secara lokal. Matikan **Samarkan percakapan** di Pengaturan untuk mengakhiri percakapan privat. Pilihan tersimpan untuk panel berikutnya.

### Offline

Setelah Ollama dan model terpasang, ekstensi hanya memanggil API lokal. Buka halaman sumber, putuskan internet, lalu bertanya seperti biasa. Untuk konten yang tidak bisa dimuat offline, gunakan **Tambah sumber** untuk menempel teks atau membuka file TXT/Markdown.

## Privasi

- Satu-satunya host yang bisa dihubungi ekstensi adalah `http://127.0.0.1:11434` — dibatasi oleh `host_permissions` dan Content Security Policy di [`manifest.json`](extension/manifest.json).
- Ikon dan pintasan memakai izin sementara `activeTab`. Tombol sidebar dapat meminta izin opsional membaca semua situs. Izin ini memungkinkan pemindaian teks dan gambar dari sidebar. Pemindaian tab baru dimulai setelah kamu memilihnya.
- Izin yang diminta: `activeTab`, `scripting`, `sidePanel`, `storage`, serta `<all_urls>` jika disetujui dari sidebar.

## Pemecahan masalah

| Gejala | Solusi |
| --- | --- |
| **Izin koneksi diperlukan** / Ollama menolak akses | Pastikan `OLLAMA_ORIGINS` cocok dengan ID ekstensi yang dipakai, termasuk awalan `chrome-extension://`. Restart Ollama dari tray, lalu **Cek ulang**. |
| Ollama tidak dapat dijangkau | Buka `http://127.0.0.1:11434` di tab biasa. Jika tidak terbuka, jalankan Ollama dari Start Menu. |
| `ollama serve` gagal `bind` di port `11434` | Ollama sudah berjalan. Pakai instance itu, atau restart lewat tray setelah mengubah izin. |
| Model tidak muncul | Jalankan `ollama list`; jika belum ada, `ollama pull gemma4:e4b`, lalu **Cek ulang**. |
| Perintah `ollama` tidak dikenali | Buka ulang PowerShell setelah instalasi. |
| Teks tab tidak muncul | Halaman pengaturan browser dan penampil PDF bawaan membatasi akses. Gunakan **Tambah sumber**. |
| Gambar tidak masuk ke **Sumber** | Pakai model dengan dukungan gambar (mis. `gemma4:e4b`), gulir sampai gambar terlihat utuh, lalu **Pindai ulang**. |

Setelah mengubah file proyek, klik **Reload** pada kartu ekstensi di `chrome://extensions`, lalu buka panel lagi dari tab sumber.

## Pengembangan

Ekstensi tidak memerlukan build. Node.js hanya dibutuhkan untuk test dan screenshot.

```powershell
npm install
```

```powershell
npm test
```

`npm test` menjalankan unit test klien Ollama ([`tests/ollama.test.mjs`](tests/ollama.test.mjs)) dengan `node:test`.

```powershell
npm run shot
```

`npm run shot` memuat ekstensi asli di Chromium (Playwright), memalsukan respons Ollama, dan menyimpan screenshot panel ke `.shots/`. Opsi yang tersedia:

```powershell
npm run shot -- --list
npm run shot -- --width 360 --height 700 --scale 2 chat
```

Gunakan `--scheme dark` untuk tema gelap dan `--headed` untuk melihat browser.

## Struktur proyek

```text
.
├── extension/              # Folder yang dimuat browser (Load unpacked)
│   ├── manifest.json       # Manifest V3: izin, CSP, shortcut
│   ├── service-worker.js   # Membuka panel samping dari ikon/shortcut
│   ├── panel.html/css/js   # UI panel samping
│   ├── chat.js             # Percakapan dan streaming jawaban
│   ├── private-chat.js     # Mode Privat
│   ├── ollama.js           # Klien API Ollama lokal
│   ├── extract-text.js     # Ekstraksi teks halaman
│   ├── page-image.js       # Pemilihan gambar relevan di halaman
│   ├── image-data.js       # Utilitas data gambar
│   ├── source-list.js      # Daftar dan editor sumber
│   ├── session.js          # Konteks sesi panel
│   └── icons/
├── scripts/shot.mjs        # Harness screenshot (Playwright)
├── tests/                  # Unit test dan fixture
└── RANCANGAN.md            # Dokumen rancangan dan tahapan
```

## Rancangan dan roadmap

Keputusan desain, arsitektur, dan tahapan pengembangan dicatat di [RANCANGAN.md](RANCANGAN.md).

## Kontribusi

Issue dan pull request dipersilakan. Untuk perubahan besar, buka issue terlebih dahulu. Pastikan `npm test` lulus sebelum mengirim PR, dan gunakan format [Conventional Commits](https://www.conventionalcommits.org/).

## Lisensi

Belum ada lisensi. Tanpa file `LICENSE`, hak cipta tetap pada pemilik repositori.
