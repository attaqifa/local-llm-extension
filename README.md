# Baca Halaman

![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4?logo=googlechrome&logoColor=white)
![Chrome 116+](https://img.shields.io/badge/Chrome-116%2B-4285F4?logo=googlechrome&logoColor=white)
![Edge](https://img.shields.io/badge/Edge-supported-0078D7?logo=microsoftedge&logoColor=white)
![Ollama](https://img.shields.io/badge/LLM-Ollama%20lokal-000000?logo=ollama&logoColor=white)
![Version](https://img.shields.io/badge/version-0.2.0-blue)

Ekstensi Chrome dan Edge yang membuka panel samping untuk **meringkas, menjelaskan, menerjemahkan, dan menjawab pertanyaan tentang halaman web** memakai model bahasa yang berjalan **lokal** lewat [Ollama](https://ollama.com). Permintaan model dikirim ke Ollama di perangkat yang sama melalui `http://127.0.0.1:11434`.

Gunakan model percakapan lokal yang sudah kamu punya di Ollama. Untuk membaca tulisan pada gambar, screenshot, atau file gambar, pilih model yang mendukung gambar.

## Daftar isi

- [Fitur](#fitur)
- [Persyaratan](#persyaratan)
- [Instalasi](#instalasi)
- [Penggunaan](#penggunaan)
- [Privasi](#privasi)
- [Pemecahan masalah](#pemecahan-masalah)
- [Publikasi](#publikasi)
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
| OS | Windows 10 22H2 atau lebih baru (langkah di bawah untuk Windows) |
| Browser | Chrome 116+ atau Microsoft Edge |
| [Ollama](https://ollama.com/download/windows) | Berjalan di `127.0.0.1:11434` |
| Model | Satu model percakapan lokal yang terpasang di Ollama |

## Instalasi

### 1. Pasang Ollama dan pilih satu model

1. Unduh dan jalankan installer [Ollama untuk Windows](https://ollama.com/download/windows), lalu buka **Ollama** dari Start Menu.
2. Sudah punya model percakapan lokal? Jalankan `ollama list` di PowerShell untuk melihat nama model, lalu lanjut ke langkah 2.
3. Jika belum, pilih salah satu perintah di bawah dan jalankan di PowerShell. Tunggu unduhan selesai, lalu jalankan `ollama list` untuk memastikannya terpasang.

| Kebutuhan | Contoh unduhan |
| --- | --- |
| Mulai dari model teks kecil | `ollama pull qwen2.5:1.5b` · [Qwen 2.5](https://ollama.com/library/qwen2.5:1.5b) |
| Alternatif model teks | `ollama pull llama3.2:3b` · [Llama 3.2](https://ollama.com/library/llama3.2:3b) |
| Membaca teks dan gambar | `ollama pull qwen2.5vl:3b` · [Qwen 2.5 VL](https://ollama.com/library/qwen2.5vl:3b) |
| Alternatif model teks dan gambar | `ollama pull gemma4:e4b` · [Gemma 4](https://ollama.com/library/gemma4:e4b) |

Kamu juga bisa mengunduh model lewat aplikasi desktop Ollama. Untuk model lain, salin nama beserta tag dari katalog, lalu gunakan perintah `ollama pull NAMA_MODEL`. Pilih varian lokal yang mendukung percakapan. Untuk gambar, cari varian dengan dukungan **Vision**. Ukuran unduhan tercantum pada halaman model. [Aplikasi Ollama](https://ollama.com/blog/new-app) · [Katalog model lokal](https://ollama.com/search?c=local)

Versi ini memakai API lokal Ollama di `http://127.0.0.1:11434`. Model untuk aplikasi seperti LM Studio bisa dipakai jika tersedia dalam versi yang dapat dijalankan lewat Ollama.

### 2. Muat ekstensi di Chrome atau Edge

1. Di halaman repositori GitHub, pilih **Code → Download ZIP** lalu ekstrak.
2. Buka `chrome://extensions` (Chrome) atau `edge://extensions` (Edge).
3. Aktifkan **Developer mode**.
4. Klik **Load unpacked** dan pilih subfolder **`extension/`** (yang berisi `manifest.json`).
5. Sematkan **Baca Halaman** lewat menu puzzle agar mudah dibuka.

[Panduan Chrome](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked) · [Panduan Edge](https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/extension-sideloading)

### 3. Izinkan ekstensi mengakses Ollama

1. Buka halaman web berisi teks, klik ikon **Baca Halaman**, lalu buka **Pengaturan**. Jika Ollama sudah tersambung, lanjut ke langkah 4.
2. Jika akses ditolak, klik **Salin alamat**. Alamatnya berbentuk `chrome-extension://ID_EKSTENSI`. Kamu juga bisa menyusunnya dari ID di halaman pengelola ekstensi, tanpa garis miring di akhir.
3. Cari **Edit environment variables for your account** di Start Menu. Di bagian **User variables**, buat variabel bernama `OLLAMA_ORIGINS` dan tempel alamat tadi sebagai nilainya. Jika variabel sudah ada, tambahkan alamat baru dengan pemisah koma tanpa spasi.
4. Dari ikon Ollama di tray Windows, pilih keluar, lalu buka ulang **Ollama** dari Start Menu. Kembali ke panel dan klik **Cek ulang**.

Lakukan ini sekali per ID ekstensi. Jika kamu memasang dari Chrome Web Store atau di browser lain, gunakan alamat yang ditampilkan oleh pemasangan tersebut. [Dokumentasi izin Ollama](https://docs.ollama.com/faq#how-can-i-allow-additional-web-origins-to-access-ollama)

### 4. Cek sambungan

1. Di **Pengaturan**, tunggu status **Ollama lokal tersambung.** Panel memilih model percakapan yang tersedia dan mengingat model yang kamu pilih sendiri.
2. Untuk fitur gambar, pilih model yang berlabel **Teks dan gambar** setelah dipilih. Setelah mengunduh model baru, klik **Cek ulang** untuk memperbarui daftar.
3. Kembali ke **Percakapan** dan kirim “Ringkas halaman ini dalam tiga poin.” Jika jawaban muncul, pemasangan selesai.

## Penggunaan

### Bertanya tentang halaman

1. Buka panel dari tab yang ingin dibaca. Jika kamu memblok teks, panel mengambil bagian itu. Jika tidak, panel mengambil isi utama halaman atau teks yang dirender. Untuk memperbarui hasil setelah mengubah seleksi, klik **Sumber → Pindai ulang**.
   Saat pindah tab, klik **Pindai tab aktif** di sidebar. Untuk tab yang belum bisa diakses, Chrome menawarkan izin tambahan lewat **Izinkan akses situs**.
2. Di **Percakapan**, ketik pertanyaan atau instruksi, lalu klik **Kirim** atau tekan **Enter** (**Shift+Enter** untuk baris baru). Kirim tanpa mengetik untuk meringkas sumber, melanjutkan percakapan tanpa sumber, atau memulai percakapan baru.

### Membaca gambar

Di **Pengaturan → Model lokal**, pilih model yang menampilkan kemampuan **Teks dan gambar**.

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

- Permintaan dari ekstensi ke model dibatasi ke `http://127.0.0.1:11434` oleh [manifest](extension/manifest.json).
- Ikon dan pintasan memakai izin sementara `activeTab`. Tombol sidebar dapat meminta izin opsional membaca semua situs. Izin ini memungkinkan pemindaian teks dan gambar dari sidebar. Pemindaian tab baru dimulai setelah kamu memilihnya.
- Rincian data yang diproses, penyimpanan, dan izin tersedia di [kebijakan privasi](PRIVACY.md).

## Pemecahan masalah

| Gejala | Solusi |
| --- | --- |
| **Izin koneksi diperlukan** / Ollama menolak akses | Buka **Pengaturan → Salin alamat** dan cocokkan hasilnya dengan `OLLAMA_ORIGINS`. Buka ulang Ollama dari tray, lalu klik **Cek ulang**. |
| Ollama tidak dapat dijangkau | Buka Ollama dari Start Menu. Kunjungi `http://127.0.0.1:11434` di tab biasa untuk mengecek apakah server berjalan, lalu klik **Cek ulang**. |
| `ollama serve` gagal `bind` di port `11434` | Ollama sudah berjalan. Pakai instance itu, atau restart lewat tray setelah mengubah izin. |
| Model belum muncul | Jalankan `ollama list`. Jika belum terpasang, unduh model percakapan lokal pilihanmu, lalu klik **Cek ulang**. |
| Model tidak mendukung percakapan teks | Pilih model chat di **Pengaturan → Model lokal**. Model embedding tidak bisa menjawab pertanyaan. |
| Perintah `ollama` tidak dikenali | Buka ulang PowerShell setelah instalasi. |
| Teks tab tidak muncul | Halaman pengaturan browser dan penampil PDF bawaan membatasi akses. Gunakan **Tambah sumber**. |
| Gambar tidak masuk ke **Sumber** | Pakai model yang menampilkan **Teks dan gambar**, gulir sampai gambar terlihat utuh, lalu klik **Pindai ulang**. |
| Respons terasa lambat atau memori habis | Coba tag model berukuran lebih kecil. Buka kembali **Pengaturan → Cek ulang** setelah mengunduhnya. |

Setelah mengubah file proyek, klik **Reload** pada kartu ekstensi di `chrome://extensions`, lalu buka panel lagi dari tab sumber.

## Publikasi

Cara membuat ZIP ekstensi, menyiapkan listing, dan mengisi instruksi pengujian reviewer tersedia di [panduan rilis](RELEASE.md).

## Pengembangan

Ekstensi tidak memerlukan build. Node.js hanya dibutuhkan untuk test dan screenshot. Contoh berikut menggunakan PowerShell di Windows.

```powershell
npm.cmd ci
```

```powershell
npm.cmd test
```

`npm.cmd test` menjalankan unit test klien Ollama ([`tests/ollama.test.mjs`](tests/ollama.test.mjs)) dengan `node:test`.

```powershell
npx.cmd playwright install chromium
npm.cmd run shot
```

`npm.cmd run shot` memuat ekstensi asli di Chromium (Playwright), menyimulasikan respons Ollama, dan menyimpan screenshot panel ke `.shots/`. Opsi yang tersedia:

```powershell
npm.cmd run shot -- --list
npm.cmd run shot -- --width 360 --height 700 --scale 2 chat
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
