#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
VENV_PYTHON="$PROJECT_ROOT/.venv/bin/python"

if [[ ! -x "$VENV_PYTHON" ]]; then
  echo "Virtual environment belum tersedia. Jalankan scripts/setup.sh terlebih dahulu." >&2
  exit 1
fi

exec "$VENV_PYTHON" "$PROJECT_ROOT/src/tugas-9/app/classifier.py"
