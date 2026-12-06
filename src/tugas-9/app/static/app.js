const fileInput = document.querySelector("#image-file");
const preview = document.querySelector("#preview");
const predictButton = document.querySelector("#predict");
const errorBox = document.querySelector("#error");
const video = document.querySelector("#camera");
const canvas = document.querySelector("#canvas");
const startCamera = document.querySelector("#start-camera");
const captureCamera = document.querySelector("#capture-camera");
const cameraNote = document.querySelector("#camera-note");
const esp32Url = document.querySelector("#esp32-url");
const esp32Status = document.querySelector("#esp32-status");
const discoverEsp32 = document.querySelector("#discover-esp32");
const captureEsp32 = document.querySelector("#capture-esp32");
let imageBase64 = null;
let stream = null;

function showImage(dataUrl) {
  imageBase64 = dataUrl;
  preview.src = dataUrl;
  preview.classList.add("visible");
  predictButton.disabled = false;
  errorBox.textContent = "";
}

function showError(message) {
  errorBox.textContent = message;
}

function renderResult(data) {
  document.querySelector("#result-empty").hidden = true;
  document.querySelector("#result").hidden = false;
  document.querySelector("#prediction").textContent = data.prediction;
  document.querySelector("#message").textContent = data.message;
  document.querySelector("#badge").textContent = data.prediction === "RAPI" ? "R" : "B";
  document.querySelector("#badge").className = `badge ${data.prediction === "RAPI" ? "tidy" : "messy"}`;
  document.querySelector("#score-messy").textContent = data.decision_scores.BERANTAKAN.toFixed(3);
  document.querySelector("#score-tidy").textContent = data.decision_scores.RAPI.toFixed(3);
}

fileInput.addEventListener("change", () => {
  const [file] = fileInput.files;
  if (!file) return;
  if (file.size > 10 * 1024 * 1024) return showError("Ukuran gambar melebihi 10 MB.");
  const reader = new FileReader();
  reader.onload = () => showImage(reader.result);
  reader.onerror = () => showError("Gambar gagal dibaca.");
  reader.readAsDataURL(file);
});

startCamera.addEventListener("click", async () => {
  try {
    stream?.getTracks().forEach((track) => track.stop());
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    video.srcObject = stream;
    captureCamera.disabled = false;
    cameraNote.textContent = "Kamera aktif. Arahkan ke ruangan lalu ambil foto.";
  } catch {
    showError("Kamera tidak dapat diakses. Periksa izin browser atau gunakan unggah foto.");
  }
});

captureCamera.addEventListener("click", () => {
  if (!video.videoWidth) return showError("Kamera belum siap.");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video, 0, 0);
  showImage(canvas.toDataURL("image/jpeg", 0.9));
});

document.querySelectorAll(".tab").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab, .source-pane").forEach((element) => element.classList.remove("active"));
    button.classList.add("active");
    document.querySelector(`#${button.dataset.tab}-pane`).classList.add("active");
  });
});

predictButton.addEventListener("click", async () => {
  if (!imageBase64) return;
  predictButton.disabled = true;
  predictButton.textContent = "Menganalisis...";
  try {
    const response = await fetch("/api/predict", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image_base64: imageBase64 }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Prediksi gagal diproses.");
    renderResult(data);
  } catch (error) {
    showError(error.message);
  } finally {
    predictButton.disabled = false;
    predictButton.textContent = "Analisis Ruangan";
  }
});

discoverEsp32.addEventListener("click", async () => {
  discoverEsp32.disabled = true;
  discoverEsp32.textContent = "Mencari...";
  try {
    const response = await fetch("/api/esp32/discover", { method: "POST" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "ESP32-CAM tidak ditemukan.");
    esp32Url.value = data.esp32_url;
    esp32Status.textContent = `Terhubung ke ${data.esp32_url}. Kamera siap.`;
    errorBox.textContent = "";
  } catch (error) {
    showError(error.message);
  } finally {
    discoverEsp32.disabled = false;
    discoverEsp32.textContent = "Cari Otomatis";
  }
});

captureEsp32.addEventListener("click", async () => {
  captureEsp32.disabled = true;
  captureEsp32.textContent = "Mengambil Foto...";
  try {
    const response = await fetch("/api/esp32/capture-predict", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ esp32_url: esp32Url.value }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Foto ESP32 gagal dianalisis.");
    showImage(data.image_base64);
    renderResult(data);
    esp32Status.textContent = data.led_updated ? `Kamera siap. LED disetel ke ${data.led_state}.` : "Prediksi berhasil, tetapi LED ESP32 tidak dapat diperbarui.";
  } catch (error) {
    showError(error.message);
  } finally {
    captureEsp32.disabled = false;
    captureEsp32.textContent = "Ambil Foto & Analisis";
  }
});

window.addEventListener("beforeunload", () => stream?.getTracks().forEach((track) => track.stop()));
