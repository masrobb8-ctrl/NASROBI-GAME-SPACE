NASROBI GAME SPACE V1 — WEB EDITION

Isi folder:
- index.html: halaman utama
- styles.css: desain responsif
- app.js: fungsi dashboard, timer, game launcher, catatan sensitivitas
- manifest.webmanifest + sw.js: dukungan PWA / offline cache
- icon.svg: ikon aplikasi

CARA MENJALANKAN:
1. Upload seluruh isi folder ini ke hosting HTTPS (misalnya GitHub Pages atau Netlify).
2. Buka alamat situs tersebut melalui Safari di iPhone.
3. Tekan tombol Bagikan di Safari.
4. Pilih "Add to Home Screen" / "Tambah ke Layar Utama".

Catatan:
- PWA membutuhkan hosting HTTPS agar service worker dan instalasi bekerja dengan benar.
- Launcher Free Fire menggunakan deep link dan keberhasilannya bergantung pada dukungan iOS/game.
- Web app tidak dapat menampilkan FPS Free Fire, mengubah sensitivitas game, mengatur CPU/GPU, atau membuat overlay di atas game.
- Catatan sensitivitas disimpan lokal di browser melalui localStorage.
