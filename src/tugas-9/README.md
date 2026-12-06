# Ekstraksi Gambar RapiCheck

Klasifikasi kondisi ruangan `RAPI` dan `BERANTAKAN` menggunakan fitur citra klasik serta SVM. Aplikasi web FastAPI dapat menerima unggahan gambar, kamera browser, atau foto dari ESP32-CAM tanpa mengubah firmware perangkat.

## Struktur Direktori

```text
tugas-9/
├── app/            # Kode classifier, FastAPI, dan aset web
├── dataset/        # Data gambar berlabel
├── docs/           # Laporan klasifikasi dan panduan penggunaan
├── hardware/esp32/ # Firmware ESP32 sebagai referensi, jangan diubah
├── notebooks/      # Notebook ekstraksi fitur awal
├── output/         # Model dan hasil evaluasi pelatihan
├── scripts/        # Perintah shell untuk setup, training, prediksi, dan web
└── README.md       # Ringkasan struktur ini
```

## Perintah Cepat

Jalankan perintah berikut dari akar repository:

```bash
./src/tugas-9/scripts/setup.sh
./src/tugas-9/scripts/train_model.sh
./src/tugas-9/scripts/run_web.sh
```

Buka `http://127.0.0.1:8000` setelah server berjalan. Panduan lengkap tersedia di `docs/panduan/`.
