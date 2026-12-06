#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
VENV_PYTHON="$PROJECT_ROOT/.venv/bin/python"

if [[ ! -x "$VENV_PYTHON" ]]; then
  python3 -m venv "$PROJECT_ROOT/.venv"
fi

"$VENV_PYTHON" -m pip install -r "$PROJECT_ROOT/requirements.txt"
echo "Dependensi RapiCheck siap digunakan."
