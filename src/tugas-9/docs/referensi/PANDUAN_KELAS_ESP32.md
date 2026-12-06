# Panduan Pakai ESP32-CAM untuk Semua Kelompok di Kelas

Halo teman-teman!

Panduan ini dibuat supaya semua kelompok di kelas bisa langsung pakai ESP32-CAM yang sama dengan proyek/model masing-masing tanpa ribet dan tanpa perlu coding ulang ESP32-nya.

## ATURAN WAJIB: JANGAN UBAH ATAU FLASH ULANG KODE DI ESP32!

Tolong **JANGAN** mengedit, mereset, atau meng-upload ulang kode apa pun ke ESP32-CAM ini, **KECUALI** memang benar-benar rusak / tidak bisa dipakai sama sekali dan sudah izin dulu ke penanggung jawab alat / dosen.

Kenapa?

1. ESP32 ini sudah diisi kode universal yang sudah dites jalan dan bisa dipakai bareng-bareng oleh semua kelompok.
2. Kalau ada yang asal upload ulang dan salah setting (misal salah pilih board/pin), kameranya bisa error dan bikin kelompok lain ikut terhambat.
3. Kalian cuma perlu menyesuaikan kode di laptop kelompok masing-masing (bisa banget dibantu AI, template prompt-nya ada di bawah!).

---

## 1. Kenalan Singkat: Cara Kerja ESP32 Kita

ESP32-CAM yang kita pakai bersama di kelas adalah **AI-Thinker ESP32-CAM (ESP32-S) + Kamera OV3660 + papan USB Micro-USB**.

Anggap saja ESP32 ini sekarang seperti kamera Wi-Fi mini:

1. Begitu dicolok listrik (ke USB laptop / powerbank / charger HP), ESP32 langsung memancarkan Wi-Fi Hotspot sendiri.
2. Laptop kalian cukup konek ke Wi-Fi ESP32 itu.
3. Program di laptop kalian (Python / Notebook / Flask / FastAPI / Streamlit / Web) tinggal minta foto lewat alamat URL, persis seperti membuka link biasa!

### Data Penting ESP32 (Catat Ini Saja)

| Info | Nilai |
|---|---|
| Nama Wi-Fi (Hotspot) | `ShoeSense-CAM` |
| Password Wi-Fi | `shoesense` |
| Alamat IP ESP32 (Selalu Tetap) | `http://192.168.4.1` |
| Resolusi Foto | 640 × 480 px (format JPEG) |
| Hostname (jika pakai Wi-Fi kelas) | `http://shoesense-cam.local` |
| Port Cari Otomatis (UDP Broadcast) | `4210` (pesan: `SHOESENSE_DISCOVER`) |

### Link Source Code ESP32 (Khusus untuk Patokan / Referensi AI)

Kalau kalian butuh melihat isi kode yang ada di dalam ESP32 sebagai patokan bikin kode di laptop (atau mau di-upload ke AI biar AI paham cara kerja ESP32-nya), silakan ambil source code-nya di sini:

**Source Code ESP32 (Google Drive):**
https://drive.google.com/drive/folders/1-IozgTEPrwfNYCaAcL_N0DarCIE494m7?usp=sharing

(Ingat: file di Google Drive ini hanya untuk referensi / bahan bacaan / dikasih ke AI supaya kode laptop kalian cocok dengan ESP32, **BUKAN** untuk di-flash ulang ke ESP32!)

---

## 2. Daftar Alamat (Endpoint) yang Bisa Dipanggil dari Laptop

Setelah laptop konek ke Wi-Fi `ShoeSense-CAM`, ESP32 menyediakan 4 alamat utama ini:

| Alamat URL | Fungsinya |
|---|---|
| `http://192.168.4.1/` | Halaman info status kamera, preview foto, & form ganti Wi-Fi ruangan (kalau butuh) |
| `http://192.168.4.1/capture` | Mengambil 1 foto JPEG terbaru langsung dari kamera ESP32 (ini yang paling penting!) |
| `http://192.168.4.1/status` | Mengecek apakah kamera siap + info perangkat (format JSON) |
| `http://192.168.4.1/led?state=on` | Menyalakan LED indikator merah kecil di belakang ESP32 (bisa juga `state=off` untuk mematikan) |

### Tes Cepat (Wajib Coba 10 Detik Sebelum Coding!)

1. Colokkan kabel Micro-USB ESP32 ke laptop / powerbank, tunggu ±5 detik.
2. Sambungkan Wi-Fi laptop ke `ShoeSense-CAM` (password: `shoesense`).
   - Catatan: Tenang, saat konek ke `ShoeSense-CAM` memang tidak ada internet, tapi model AI/ML di laptop kalian jalan lokal (offline), jadi tetap lancar! Cara ini juga bebas dari blokir Wi-Fi kampus.
3. Buka browser (Chrome/Edge), ketik `http://192.168.4.1/capture` lalu Enter.
4. Kalau foto dari kamera langsung muncul, berarti ESP32 100% siap dipakai kelompok kalian!

---

## 3. Panduan Menyesuaikan Proyek Kalian Pakai AI (ChatGPT / Gemini / Claude / Cursor / dll.)

Buat teman-teman yang menyesuaikan kodenya dibantu AI, ikuti 2 tips penting ini biar AI tidak ngawur:

1. Lampirkan file source code ESP32 dari Google Drive di atas (atau copas bagian **Data Penting** & **Daftar Endpoint** di panduan ini) ke chat AI kalian.
2. Selalu larang AI mengubah kode ESP32! Karena AI sering kelewat rajin bikin kode `.ino` baru, padahal kita cuma mau ubah kode di laptop!

Berikut template prompt siap copy-paste yang tinggal kalian sesuaikan sedikit dengan proyek kelompok kalian:

### Prompt 1: Kalau Proyek Kalian Berbentuk Web App (Flask / FastAPI / Streamlit / HTML+JS)

```text
Saya punya project computer vision di laptop menggunakan [SEBUTKAN: misal FastAPI / Flask / Streamlit] dengan model [SEBUTKAN MODEL KALIAN, misal YOLOv8 / CNN / Scikit-Learn].
Saya ingin menyambungkan project laptop saya ke ESP32-CAM yang SUDAH di-flash firmware universal (source code ESP32 saya lampirkan sebagai referensi, atau spesifikasinya di bawah).

ATURAN WAJIB:
- JANGAN ubah atau buat kode Arduino/ESP32! Cukup modifikasi kode di sisi laptop/project saya saja.

Spesifikasi ESP32-CAM yang sudah berjalan:
- Default URL (Hotspot AP "ShoeSense-CAM"): http://192.168.4.1
- GET /capture → mengembalikan gambar JPEG terbaru (image/jpeg, 640x480)
- GET /status → mengembalikan JSON status kamera (device_id, camera_ready, ip, rssi)
- GET /led?state=on atau /led?state=off → menyalakan/mematikan LED indikator di ESP32
- UDP Broadcast port 4210 dengan pesan "SHOESENSE_DISCOVER" → membalas JSON info & IP ESP32 (untuk fitur cari otomatis jika pakai Wi-Fi kelas yang sama)

Tolong tambahkan ke project saya:
1. Input alamat URL ESP32 (default "http://192.168.4.1") dan tombol "Cari Otomatis" (UDP port 4210 + cek 192.168.4.1 & shoesense-cam.local).
2. Tombol "Ambil Foto & Prediksi dari ESP32" yang menarik JPEG dari {ESP32_URL}/capture lewat backend Python (agar tidak kena error CORS di browser), menampilkan fotonya, lalu menjalankan model klasifikasi/deteksi saya.
3. Setelah prediksi keluar, kirim sinyal ke {ESP32_URL}/led?state=on jika hasilnya [SEBUTKAN KONDISI PERINGATAN KALIAN], atau state=off jika normal.
```

### Prompt 2: Kalau Proyek Kalian Berbentuk Jupyter Notebook / Script Python Biasa

```text
Saya punya script/notebook Python yang melakukan prediksi gambar menggunakan model [SEBUTKAN MODEL KALIAN].
Saat ini input gambarnya masih dari file lokal / webcam laptop.

Tolong ubah/tambahkan fungsi agar bisa mengambil gambar langsung dari ESP32-CAM via HTTP tanpa mengubah kode ESP32 sama sekali:
- Alamat ESP32 default: http://192.168.4.1
- Ambil foto JPEG terbaru: GET http://192.168.4.1/capture
- (Opsional) Kontrol LED ESP32: GET http://192.168.4.1/led?state=on atau state=off

Buatkan kode Python sederhana (pakai urllib/requests + PIL atau OpenCV sesuai kode saya) untuk mengambil gambar dari ESP32, menampilkannya, lalu langsung memasukkannya ke fungsi prediksi model saya.
```

### Prompt 3: Kalau Prediksi Model Kalian Meleset saat Pakai Foto ESP32-CAM

(Karena kualitas gambar kamera OV3660 di ESP32 lebih rendah/beda warna dibanding kamera HP!)

```text
Model saya akurat di foto kamera HP, tapi akurasinya turun saat dites pakai foto dari kamera ESP32-CAM OV3660 (640x480 JPEG).

Tolong buatkan script Python sederhana untuk:
1. Mengambil & menyimpan 20-30 foto sampel per kelas langsung dari http://192.168.4.1/capture ke folder dataset saya.
2. Melakukan fine-tuning / retrain cepat model saya agar lebih akurat terhadap karakteristik gambar dari kamera ESP32-CAM ini.
```

---

## 4. Contoh Kode Python Siap Pakai (Kalau Mau Copas Langsung)

### A. Untuk PIL / PyTorch / Ultralytics YOLO / Scikit-Learn

```python
import io
import urllib.request
from PIL import Image

ESP32_URL = "http://192.168.4.1"  # Ganti kalau pakai IP Wi-Fi kelas

# 1. Ambil foto terbaru dari ESP32-CAM
with urllib.request.urlopen(f"{ESP32_URL}/capture", timeout=5) as resp:
    image = Image.open(io.BytesIO(resp.read())).convert("RGB")

image.save("foto_esp32.jpg")  # opsional kalau mau disimpan
print("Berhasil ambil foto ukuran:", image.size)

# 2. Masukkan `image` (atau "foto_esp32.jpg") ke model kelompok kalian di sini
# hasil = model.predict(image)

# 3. (Opsional) Nyalakan / matikan LED merah di belakang ESP32
peringatan = True  # ganti dengan kondisi hasil prediksi kalian
urllib.request.urlopen(f"{ESP32_URL}/led?state={'on' if peringatan else 'off'}", timeout=2).read()
```

### B. Untuk OpenCV (`cv2`)

```python
import urllib.request
import numpy as np
import cv2

ESP32_URL = "http://192.168.4.1"

with urllib.request.urlopen(f"{ESP32_URL}/capture", timeout=5) as resp:
    img_bytes = np.frombuffer(resp.read(), dtype=np.uint8)

frame = cv2.imdecode(img_bytes, cv2.IMREAD_COLOR)
print("Ukuran frame OpenCV:", frame.shape)

# Lanjut proses OpenCV / prediksi model kalian dari `frame`
```

---

## 5. (Opsional) Pakai Wi-Fi Kelas Bersama Tanpa Flash Ulang

Kalau ingin beberapa laptop terkoneksi sekaligus sambil tetap punya internet di Wi-Fi kelas:

1. 1 orang saja konek ke Hotspot `ShoeSense-CAM` (`shoesense`).
2. Buka browser ke `http://192.168.4.1/`.
3. Isi Nama Wi-Fi kelas (wajib 2.4 GHz) & password-nya, lalu klik **Simpan & Hubungkan Wi-Fi**.
4. Lihat alamat IP Wi-Fi Kelas yang muncul di halaman tersebut. Semua laptop di Wi-Fi kelas yang sama tinggal pakai IP itu, `http://shoesense-cam.local`, atau fitur **Cari Otomatis**!

**Peringatan:** Kalau ternyata Wi-Fi kampus memblokir komunikasi antar perangkat (tidak bisa diakses), langsung kembali saja pakai Hotspot `ShoeSense-CAM` (`http://192.168.4.1`). Hotspot ini selalu aktif.

---

## 6. Tips Biar Hasil Foto & Demo Kelompok Kalian Maksimal

- **Pencahayaan itu kunci:** Kamera OV3660 di ESP32 sensornya kecil. Pastikan ruangan/objek cukup terang supaya gambar tidak gelap atau buram.
- **Jangan goyang saat jepret:** Taruh ESP32 di dudukan/meja atau pegang stabil 1-2 detik saat klik ambil foto.
- **Jaga fisik alatnya bareng-bareng:**
  - Pegang board dari bagian pinggir.
  - Jangan menarik kabel pita kamera dan jangan melepas ESP32 dari papan USB bawahnya (takut terbalik saat pasang lagi!).
- Setelah giliran kelompok selesai, putuskan (Disconnect) Wi-Fi `ShoeSense-CAM` di laptop kalian biar kelompok berikutnya langsung bisa konek.

---

## 7. Masalah Umum & Solusi Cepat

| Masalah | Cara Mengatasinya |
|---|---|
| `http://192.168.4.1/capture` tidak bisa dibuka | Cek Wi-Fi laptop. Windows kadang balik otomatis ke Wi-Fi kampus karena `ShoeSense-CAM` tidak ada internet. Konekkan ulang ke `ShoeSense-CAM`. |
| Wi-Fi `ShoeSense-CAM` tidak muncul | Cek apakah kabel USB sudah tertancap rapat, coba pindah port USB / ganti kabel Micro-USB, lalu tekan tombol RST 1x pada papan bawah ESP32. |
| Di browser muncul error CORS saat fetch langsung dari JavaScript | Jangan panggil `http://192.168.4.1/capture` langsung dari JS frontend jika diblokir browser. Panggil lewat backend Python kalian (Flask/FastAPI) sebagai perantara. |
| Foto dari ESP32 buram / gelap | Pastikan cahaya terang, lensa bersih (tidak terhalang jari), dan board diam tidak goyang saat jepret. |
| Request timeout / lambat | Pastikan tidak ada laptop kelompok lain yang masih membuka halaman/menarik foto dari ESP32 di saat bersamaan. |

---

## 8. Prosedur Darurat (Hanya Jika Benar-Benar Tidak Bisa Dipakai Sama Sekali)

Jika sudah dicoba restart tombol RST, ganti kabel/daya USB, dan dites di 2-3 laptop berbeda tapi ESP32 tetap mati / tidak memancarkan Wi-Fi / kamera Gagal Init terus:

1. Jangan langsung di-flash sendiri. Koordinasikan dulu dengan penanggung jawab alat / dosen.
2. Cek dulu apakah kabel pita kamera kendor (cabut USB dulu sebelum merapikan kabel pita).
3. Jika memang terpaksa harus di-flash ulang, gunakan source code resmi dari link Google Drive di atas (atau folder `esp32/shoe_sense_esp32s3/` di repo ini) dengan board **AI Thinker ESP32-CAM** di Arduino IDE (**Upload Speed: 115200**).
