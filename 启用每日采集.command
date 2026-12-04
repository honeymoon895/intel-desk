#!/bin/zsh
set -eu
cd "${0:A:h}"
node_path="$(command -v node || true)"
if [[ -z "$node_path" ]]; then
  print '需要先安装 Node.js 20 或更新版本。'
  exit 1
fi
"$node_path" scripts/install-schedule.mjs
