#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
VENV_PYTHON="$PROJECT_ROOT/.venv/bin/python"
MODEL_PATH="$PROJECT_ROOT/src/ekstraksi_gambar/output/model_klasifikasi_kerapian.joblib"

if [[ ! -x "$VENV_PYTHON" ]]; then
  echo "Virtual environment belum tersedia. Jalankan scripts/setup.sh terlebih dahulu." >&2
  exit 1
fi

if [[ ! -f "$MODEL_PATH" ]]; then
  echo "Model belum tersedia. Jalankan scripts/train_model.sh terlebih dahulu." >&2
  exit 1
fi

exec "$VENV_PYTHON" -m uvicorn src.ekstraksi_gambar.app.web:app --app-dir "$PROJECT_ROOT" --host "${HOST:-127.0.0.1}" --port "${PORT:-8000}" --reload "$@"
