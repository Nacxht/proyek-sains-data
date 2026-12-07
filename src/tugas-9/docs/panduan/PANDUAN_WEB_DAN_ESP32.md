# Panduan Web Static dan ESP32-CAM RapiCheck

Panduan ini menjelaskan cara menjalankan website RapiCheck di laptop dan menghubungkannya dengan ESP32-CAM. Model klasifikasi berjalan lokal di laptop melalui FastAPI; ESP32 hanya berperan sebagai kamera Wi-Fi dan indikator LED.

## Setup dan Penggunaan Web Static

1. Buka terminal pada direktori utama repository `ProyekSainsData`.
2. Pastikan virtual environment dan model klasifikasi sudah tersedia. Jika model belum ada, latih terlebih dahulu:

   ```bash
   ./src/tugas-9/scripts/train_model.sh
   ```

3. Pasang dependensi proyek, termasuk FastAPI dan Uvicorn:

   ```bash
   ./src/tugas-9/scripts/setup.sh
   ```

4. Jalankan server web:

   ```bash
   ./src/tugas-9/scripts/run_web.sh
   ```

5. Buka `http://127.0.0.1:8000` pada browser laptop.
6. Gunakan salah satu sumber gambar berikut:
   - **Unggah Foto**: pilih file JPG atau PNG dengan ukuran maksimum 10 MB, lalu klik **Analisis Ruangan**.
   - **Kamera**: pilih tab **Kamera**, klik **Nyalakan Kamera**, izinkan akses kamera pada browser, ambil foto, lalu klik **Analisis Ruangan**. Untuk pemantauan berkala, pilih interval dan tekan **Mulai Streaming**. Setiap frame baru diprediksi secara berurutan; tekan **Hentikan Streaming** atau pindah tab untuk menghentikannya.
   - **ESP32-CAM**: pilih tab **ESP32-CAM** dan ikuti bagian kedua panduan ini.

Hasil menampilkan kelas `RAPI` atau `BERANTAKAN` serta *decision score* dari SVM. Nilai ini menunjukkan kecenderungan model, bukan probabilitas pasti. Untuk menghentikan server, tekan `Ctrl+C` pada terminal.

Struktur web yang digunakan:

- Backend FastAPI: `src/tugas-9/app/web.py`
- Halaman web: `src/tugas-9/app/static/index.html`
- JavaScript antarmuka: `src/tugas-9/app/static/app.js`
- CSS antarmuka: `src/tugas-9/app/static/style.css`
- Model: `src/tugas-9/output/model_klasifikasi_kerapian.joblib`

## Setup dan Penggunaan ESP32-CAM

**Jangan mengubah atau mengunggah ulang firmware ESP32.** Perangkat sudah memiliki firmware universal dan aplikasi web hanya memanggil endpoint yang telah tersedia.

1. Colokkan ESP32-CAM ke sumber daya melalui kabel Micro-USB dan tunggu sekitar 5 detik.
2. Sambungkan laptop ke Wi-Fi ESP32:
   - SSID: `ShoeSense-CAM`
   - Password: `shoesense`
3. Pastikan kamera dapat diakses dengan membuka `http://192.168.4.1/capture` pada browser. Jika foto muncul, ESP32 siap digunakan.
4. Jalankan web RapiCheck dari laptop sesuai bagian pertama, lalu buka `http://127.0.0.1:8000`.
5. Pilih tab **ESP32-CAM**.
6. Gunakan salah satu cara koneksi berikut:
   - Klik **Cari Otomatis**. Aplikasi mengirim discovery UDP `SHOESENSE_DISCOVER` ke port `4210`, lalu mencoba alamat default dan hostname perangkat jika discovery tidak membalas.
   - Masukkan alamat ESP32 secara manual. Gunakan `http://192.168.4.1` saat laptop memakai hotspot ESP32. Jika ESP32 telah terhubung ke Wi-Fi kelas yang sama, gunakan IP yang tampil pada halaman ESP32 atau `http://shoesense-cam.local`.
7. Klik **Ambil Foto & Analisis** untuk satu kali prediksi. Backend FastAPI mengambil JPEG dari `GET /capture`, mengirimkannya ke model lokal, dan menampilkan foto serta hasil prediksi pada website.
8. Untuk pemantauan berkala, pilih interval 3, 5, atau 10 detik lalu tekan **Mulai Streaming**. Website mengambil dan menganalisis satu foto pada tiap interval secara berurutan. Tekan **Hentikan Streaming** atau pindah tab untuk menghentikannya. Streaming otomatis berhenti jika ESP32 tidak dapat dihubungi agar perangkat tidak menerima request berulang yang gagal.
9. Indikator fisik akan diatur otomatis pada setiap hasil:
   - Hasil `BERANTAKAN`: aplikasi memanggil `GET /led?state=berantakan`; LED peringatan menyala dan buzzer akan berbunyi jika tersedia.
   - Hasil `RAPI`: aplikasi memanggil `GET /led?state=rapi`; LED peringatan dimatikan.

Jika aplikasi menyatakan ESP32 tidak dapat dihubungi, periksa bahwa laptop masih tersambung ke `ShoeSense-CAM`. Sistem operasi kadang berpindah kembali ke Wi-Fi yang memiliki internet. Jika foto gelap atau buram, tambahkan pencahayaan dan stabilkan kamera sebelum mengambil gambar.
