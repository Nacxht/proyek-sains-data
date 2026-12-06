---
title: Klasifikasi Kerapian Ruangan
---

## Metode

Model membedakan dua kelas: **BERANTAKAN** dan **RAPI**. Pendekatan yang dipakai sepenuhnya *machine learning* klasik, tanpa CNN, YOLO, atau model deep learning.

Setiap foto diperkecil menjadi 160 x 120 piksel lalu diekstraksi menjadi fitur berikut:

- Statistik dan histogram warna HSV untuk karakter pencahayaan dan distribusi warna.
- Fitur tekstur GLCM dan Local Binary Pattern (LBP).

Fitur dinormalisasi dengan `StandardScaler` dan diklasifikasikan oleh Support Vector Machine (SVM). Beberapa konfigurasi SVM yang ber-regularisasi dibandingkan, lalu kandidat terbaik dipilih berdasarkan *macro F1*.

## Validasi Anti-Overfit

Foto dalam satu folder kelompok cenderung berasal dari sesi, ruangan, dan sudut pengambilan yang serupa. Karena itu evaluasi tidak menggunakan pengacakan foto biasa. Pipeline memakai **5-fold StratifiedGroupKFold**: semua foto dari satu kombinasi kelas/kelompok selalu hanya masuk data latih atau data uji pada sebuah fold. Ini menghindari kebocoran foto serupa dan menghasilkan estimasi generalisasi yang lebih jujur.

Model akhir hanya dilatih ulang dengan seluruh data setelah evaluasi selesai. Nilai evaluasi dan prediksi validasi silang yang dihasilkan tersimpan di `output/`, sehingga hasil dapat diaudit.

Pada dataset saat ini (166 foto, 7 sesi kelompok), model linear SVM terpilih mencapai **akurasi validasi silang berbasis kelompok 63,25%** dan **macro F1 62,77%**. Metrik ini adalah evaluasi yang lebih ketat daripada pembagian acak per foto; nilainya perlu diperbarui dengan menjalankan pelatihan ulang apabila dataset berubah.

## Menjalankan Pelatihan

Jalankan dari akar repositori:

```bash
./src/ekstraksi_gambar/scripts/train_model.sh
```

Artefak yang dibuat:

- `output/model_klasifikasi_kerapian.joblib`: model klasik terlatih.
- `output/evaluasi_model.json`: metrik validasi silang dan confusion matrix.
- `output/perbandingan_model.csv`: skor semua kandidat model.
- `output/prediksi_validasi_silang.csv`: prediksi out-of-fold setiap foto.

## Prediksi Foto Baru

```bash
./src/ekstraksi_gambar/scripts/predict_image.sh path/ke/foto.jpg
```

Perintah menampilkan kelas prediksi beserta *decision score* setiap kelas. Foto baru sebaiknya diambil pada pencahayaan dan jarak kamera yang mendekati data latih.

## Antarmuka Web

Web app FastAPI menerima gambar melalui unggah file atau foto dari kamera browser. Jalankan dari akar repositori setelah memasang dependensi:

```bash
./src/ekstraksi_gambar/scripts/setup.sh
./src/ekstraksi_gambar/scripts/run_web.sh
```

Buka `http://127.0.0.1:8000`. Kamera browser membutuhkan izin pengguna; pada perangkat seluler, akses melalui HTTPS atau `localhost` agar browser mengizinkan kamera.

### ESP32-CAM

Tidak ada perubahan atau *flash* firmware ESP32. Sambungkan laptop ke hotspot `ShoeSense-CAM` (password `shoesense`), lalu pada tab **ESP32-CAM** tekan **Cari Otomatis** atau gunakan alamat bawaan `http://192.168.4.1`. Tombol **Ambil Foto & Analisis** meminta JPEG dari endpoint `/capture` melalui backend FastAPI, kemudian mengklasifikasikannya secara lokal.

Sebagai indikator fisik, aplikasi mengirim `/led?state=berantakan` apabila prediksi adalah `BERANTAKAN`, sehingga LED menyala (dan buzzer berbunyi bila tersedia). Untuk prediksi `RAPI`, aplikasi mengirim `/led?state=rapi` agar LED dimatikan. Ini mengikuti endpoint firmware universal yang telah tersedia dan tidak mengubah kode ESP32.
