# Cara Kerja ESP32-CAM dengan Web RapiCheck

## Gambaran Arsitektur

Sistem RapiCheck dibagi menjadi tiga komponen. ESP32-CAM bertugas mengambil foto dan menyalakan atau mematikan indikator LED. Aplikasi FastAPI di laptop bertugas menerima permintaan dari browser, mengambil foto dari ESP32, menjalankan model klasifikasi, lalu mengirim perintah LED kembali ke ESP32. Browser hanya menampilkan antarmuka dan hasil prediksi.

```text
Browser
  |  HTTP ke localhost:8000
  v
FastAPI di laptop + model SVM lokal
  |  HTTP ke ESP32-CAM
  v
ESP32-CAM: kamera JPEG, Wi-Fi, LED indikator
```

Model klasifikasi tidak dijalankan di ESP32. Model berada pada laptop di `output/model_klasifikasi_kerapian.joblib`, sehingga ESP32 tidak perlu di-*flash* ulang dan tetap dapat digunakan bersama oleh kelompok lain.

## Koneksi Perangkat

Saat diberi daya, ESP32-CAM membuat hotspot Wi-Fi bernama `ShoeSense-CAM` dengan password `shoesense`. Laptop dihubungkan ke hotspot ini agar dapat mengakses ESP32 pada alamat tetap `http://192.168.4.1`.

ESP32 juga dapat disetel untuk terhubung ke Wi-Fi kelas melalui halaman bawaan perangkat. Dalam kondisi tersebut, alamat dapat berupa IP Wi-Fi kelas atau hostname `http://shoesense-cam.local`. Aplikasi web menyediakan tombol **Cari Otomatis** yang bekerja dengan urutan berikut:

1. FastAPI mengirim broadcast UDP `SHOESENSE_DISCOVER` pada port `4210`.
2. ESP32 membalas data status JSON berisi identitas perangkat dan port HTTP.
3. Jika discovery tidak membalas, aplikasi mencoba `http://192.168.4.1`.
4. Jika alamat tetap tidak tersedia, aplikasi mencoba `http://shoesense-cam.local`.

Browser tidak berkomunikasi langsung dengan ESP32. Backend FastAPI menjadi perantara agar aplikasi tidak terkena pembatasan CORS dan agar model lokal tetap aman berada di laptop.

## Alur Ambil Foto dan Prediksi

Ketika pengguna memilih tab **ESP32-CAM** lalu menekan **Ambil Foto & Analisis**, prosesnya berlangsung sebagai berikut:

1. Browser mengirim `POST /api/esp32/capture-predict` ke FastAPI dengan alamat ESP32 yang dipilih pengguna.
2. FastAPI meminta `GET /status` untuk memastikan perangkat yang dituju adalah ShoeSense ESP32-CAM dan kamera siap digunakan.
3. FastAPI meminta `GET /capture` ke ESP32.
4. ESP32 mengambil frame terbaru dari kamera OV3660/OV2640 dan mengirimkannya sebagai JPEG.
5. FastAPI membaca JPEG di memori, mengubahnya menjadi array gambar, dan mengekstraksi fitur warna HSV, tekstur GLCM, serta Local Binary Pattern.
6. Vektor fitur diberikan ke model SVM klasik untuk menghasilkan kelas `RAPI` atau `BERANTAKAN` beserta *decision score*.
7. FastAPI mengirim hasil dan salinan JPEG dalam format base64 ke browser untuk ditampilkan.

Tidak ada foto dari ESP32 yang disimpan permanen oleh web app. Foto diproses di memori untuk satu permintaan prediksi.

## Alur LED dan Status

Setelah prediksi diperoleh, FastAPI mengirim perintah ke endpoint LED milik ESP32:

| Hasil model | Request ke ESP32 | Perilaku perangkat |
|---|---|---|
| `BERANTAKAN` | `GET /led?state=berantakan` | LED peringatan menyala; buzzer berbunyi bila tersedia. |
| `RAPI` | `GET /led?state=rapi` | LED peringatan dimatikan. |

Jika pengiriman perintah LED gagal, hasil prediksi tetap ditampilkan karena proses klasifikasi sudah selesai. Website akan memberi status bahwa LED tidak dapat diperbarui. Kondisi ini biasanya terjadi jika koneksi Wi-Fi ke ESP32 terputus setelah foto berhasil diambil.

## Endpoint yang Digunakan

Endpoint berikut sudah tersedia pada firmware universal ESP32 dan hanya dipanggil oleh aplikasi laptop:

| Endpoint ESP32 | Fungsi pada RapiCheck |
|---|---|
| `GET /status` | Memastikan kamera siap dan perangkat benar-benar ShoeSense ESP32-CAM. |
| `GET /capture` | Mengambil satu foto JPEG untuk diklasifikasikan. |
| `GET /led?state=berantakan` | Menyalakan indikator peringatan untuk hasil berantakan. |
| `GET /led?state=rapi` | Mematikan indikator untuk hasil rapi. |
| UDP `4210` | Menemukan ESP32 secara otomatis dengan pesan `SHOESENSE_DISCOVER`. |

Integrasi ini bersifat *pull mode*: laptop meminta foto saat tombol ditekan atau secara berkala ketika pengguna mengaktifkan streaming. Streaming bukan video kontinu dari ESP32; aplikasi meminta satu foto baru, menunggu prediksi selesai, lalu menunggu interval 3, 5, atau 10 detik sebelum request berikutnya. ESP32 tidak mengirim video terus-menerus dan tidak menyimpan model klasifikasi.
