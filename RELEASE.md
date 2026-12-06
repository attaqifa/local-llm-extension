# Rilis Baca Halaman

## GitHub

1. Jika memindahkan kode dari repositori lain, buat repositori baru dari snapshot sumber yang sudah diperiksa. Unggah kode, dokumentasi, dan pengujian. Simpan kunci pengemasan serta konfigurasi pribadi di luar arsip publik.
2. Tautkan halaman repositori sebagai situs proyek dan aktifkan **Issues** untuk dukungan pengguna. URL publik untuk [kebijakan privasi](PRIVACY.md) harus bisa dibuka tanpa masuk ke GitHub.
3. Jika pemilik ingin mengizinkan penggunaan ulang, perubahan, dan distribusi, tambahkan lisensi yang dipilih pemilik. [Panduan lisensi GitHub](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository)

## Paket Chrome Web Store

1. Ikuti [instruksi pengembangan](README.md#pengembangan) untuk memasang dependensi dan menjalankan pengujian. Muat folder **extension/** di profil Chrome baru dan uji dengan Ollama menggunakan satu model teks serta satu model dengan dukungan gambar.
2. Periksa versi di `extension/manifest.json`. Untuk pembaruan, gunakan nomor versi di atas paket terakhir yang diunggah.
3. Buat ZIP dari isi folder **extension/**. Periksa bahwa `manifest.json` berada di akar ZIP.

   ```powershell
   $version = (Get-Content .\extension\manifest.json -Raw | ConvertFrom-Json).version
   New-Item -ItemType Directory -Path .\dist -Force | Out-Null
   $extensionFiles = Get-ChildItem -Name -LiteralPath .\extension
   tar.exe -a -c -f ".\dist\baca-halaman-$version-chrome.zip" -C .\extension $extensionFiles
   tar.exe -t -f ".\dist\baca-halaman-$version-chrome.zip"
   ```

4. Buat item di Developer Dashboard dan unggah ZIP. Isi **Store listing**, **Privacy practices**, dan **Test instructions**. [Panduan persiapan paket](https://developer.chrome.com/docs/webstore/prepare) · [Panduan publikasi Chrome Web Store](https://developer.chrome.com/docs/webstore/publish)

## Store listing

**Nama** Baca Halaman

**Bahasa** Bahasa Indonesia

**Deskripsi**

> Ringkas, jelaskan, terjemahkan, dan tanyakan isi halaman web dari panel samping Chrome. Baca Halaman memakai Ollama dan model percakapan yang berjalan di komputermu. Pilih model teks untuk membaca artikel, atau model dengan dukungan gambar untuk membaca screenshot dan gambar.
>
> Ekstensi membaca judul, domain, dan isi tab yang kamu pilih. Pesan, teks sumber, dan gambar yang digunakan diproses di perangkatmu.
>
> Pasang Ollama dan unduh satu model lokal sebelum menggunakan ekstensi. Buka Pengaturan di panel untuk melihat model yang tersedia dan mengikuti petunjuk izin koneksi.

Gunakan ikon `extension/icons/page-128.png` dan sedikitnya satu screenshot penggunaan asli berukuran 640 × 400 atau 1280 × 800. Tambahkan URL repositori publik dan kanal dukungan. [Persyaratan gambar listing](https://developer.chrome.com/docs/webstore/images)

## Privacy practices

**Tujuan tunggal** Mengolah isi halaman yang dipilih pengguna melalui panel samping dengan model Ollama lokal.

| Izin | Alasan |
| --- | --- |
| `activeTab` | Memberi akses sementara ke tab yang dipilih ketika pengguna mengklik ikon atau memakai pintasan. |
| `scripting` | Membaca teks yang dirender dan mencari posisi gambar pada dokumen sumber. |
| `sidePanel` | Menampilkan percakapan, sumber, dan pengaturan di samping halaman. |
| `storage` | Menyimpan pilihan pengguna di browser dan penanda sesi untuk membuka panel pada tab yang tepat. |
| `http://127.0.0.1:11434/*` | Menghubungkan panel ke API Ollama pada perangkat pengguna. |
| `<all_urls>` (opsional) | Mengizinkan pemindaian dari tombol sidebar pada tab web yang baru dipilih. Chrome mensyaratkan `activeTab` atau `<all_urls>` untuk mengambil tangkapan tab saat membaca gambar. Ikon toolbar memberi akses sementara jika pengguna memilih untuk tidak memberi izin luas. |

Masukkan URL publik `PRIVACY.md`. Ungkapkan pemrosesan lokal atas isi situs dan gambar sesuai kategori yang tersedia di dashboard. Seluruh JavaScript ekstensi disertakan di dalam ZIP. [Panduan privasi Chrome Web Store](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy) · [FAQ data pengguna](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq) · [Izin tangkapan tab](https://developer.chrome.com/docs/extensions/reference/api/tabs#method-captureVisibleTab)

## Test instructions

> 1. Install and open Ollama on the same computer. In a terminal run `ollama pull qwen2.5:1.5b` for a small local text model. To test images, also download `qwen2.5vl:3b` or use another installed vision model.
> 2. Open a regular web page, click the Baca Halaman toolbar icon, and open **Pengaturan** (Settings). If Ollama rejects the connection, click **Salin alamat** (Copy address). Add that exact address to the Ollama server's `OLLAMA_ORIGINS` environment variable, restart Ollama, and click **Cek ulang** (Check again). On Windows, use **Edit environment variables for your account** to update the user variable.
> 3. Confirm **Ollama lokal tersambung.** appears. Open **Percakapan** (Chat), type “Ringkas halaman ini dalam tiga poin”, and click **Kirim** (Send). The panel streams the response using the selected local model.
> 4. For the image check, choose a model that shows **Teks dan gambar** (Text and images). Open **Sumber → Tambah sumber** (Sources → Add source), paste a screenshot or select a PNG, and click **Baca gambar** (Read image). Verify the resulting text appears as an editable source.
> 5. To check optional permissions, open a new web tab and click **Pindai tab aktif** (Scan active tab). If the panel offers **Izinkan akses situs** (Allow site access), deny the prompt, then use the toolbar icon on that same tab. The toolbar path should still read the tab.
