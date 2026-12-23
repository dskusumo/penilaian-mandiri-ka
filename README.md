# Sistem Penilaian Mandiri Pemanfaatan Kecerdasan Artifisial (MVP)

Prototipe penilaian mandiri pemanfaatan KA oleh Pelaku Sektor (pilot Komdigi). Seluruh data contoh adalah data dummy.

## Alur
1. Pelaku Sektor mengisi dan mengirim penilaian.
2. Operator memverifikasi: semua jawaban Sesuai menjadi Tervalidasi, selain itu dikembalikan.
3. Operator mengajukan ekspor dengan tanggal persetujuan ekspor.
4. Atasan menyetujui atau mengembalikan ajuan.
5. Operator mengekspor; status menjadi Diekspor (simulasi Sistem Pemantauan Terpadu).

## Menjalankan
```bash
python3 -m http.server 8000
```
Buka http://localhost:8000. Di luar claude.ai aplikasi berjalan dalam mode lokal (data tersimpan di browser). Login demo: kata sandi `demo`.

## Isi
- `index.html`, `app.js`, `style.css`, `extra.css`: aplikasi
- `seed.json`: data contoh
- `xlsx.full.min.js`: pustaka SheetJS untuk unduh Excel
- `docs/`: slide presentasi MVP
