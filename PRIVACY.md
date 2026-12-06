# Kebijakan privasi Baca Halaman

Baca Halaman membantu pengguna membaca dan mengolah halaman web dengan model percakapan lokal di Ollama. Ekstensi memproses data untuk menjalankan fitur yang dipilih pengguna.

## Data yang diproses

- Saat pengguna membuka panel dari ikon atau memulai pemindaian, ekstensi membaca judul, domain, dan teks tab sumber. Pemindaian gambar dapat mengambil tangkapan area tab yang terlihat dan memotongnya ke gambar yang dipilih untuk dibaca.
- Pengguna juga dapat memasukkan pesan, teks, file TXT atau Markdown, serta gambar dari clipboard atau file lokal. Data sumber dapat diperiksa, diedit, atau dihapus di panel **Sumber**.
- Ekstensi mengirim pesan, konteks percakapan, dan sumber teks yang dipakai ke Ollama saat pengguna mengirim permintaan. Saat fitur baca gambar berjalan, ekstensi mengirim potongan gambar atau gambar yang dimasukkan pengguna ke Ollama untuk ditranskripsikan.

## Pemrosesan dan pembagian data

Permintaan model dari ekstensi dikirim ke layanan Ollama di perangkat yang sama di alamat `http://127.0.0.1:11434`. Ekstensi tidak mengirim isi halaman, gambar, atau percakapan ke pengembang maupun server eksternal. Ekstensi tidak memiliki akun, iklan, atau analitik.

Penggunaan dan pemindahan informasi yang diterima dari API Chrome oleh Baca Halaman mematuhi Kebijakan Data Pengguna Chrome Web Store, termasuk persyaratan Penggunaan Terbatas. [Ketentuan Chrome Web Store](https://developer.chrome.com/docs/webstore/program-policies/limited-use)

## Penyimpanan dan kontrol

- Teks sumber, gambar, dan riwayat percakapan dipegang sementara dalam memori panel. Menutup panel menghapus data tersebut dari panel.
- Browser menyimpan pilihan model, pengaturan **Thinking**, dan pilihan penyamaran secara lokal. Penanda sementara yang menghubungkan panel dengan tab dan dokumen sumber disimpan selama sesi browser. Menghapus instalasi ekstensi menghapus pengaturan yang disimpan oleh ekstensi.
- **Samarkan percakapan** menyembunyikan isi di layar. Ollama tetap memproses permintaan dan sumber yang dipakai saat fitur ini aktif.
- Akses situs tambahan bersifat opsional dan dapat dicabut melalui pengaturan ekstensi di browser. Pengguna tetap dapat membaca tab melalui ikon ekstensi selama browser mengizinkan akses ke halaman tersebut.

## Kontak

Untuk pertanyaan tentang privasi, gunakan kanal dukungan yang tercantum di listing Baca Halaman atau tab **Issues** pada repositori yang memuat kebijakan ini.
