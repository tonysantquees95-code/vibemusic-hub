// Troca o executável por um lançador que abre o app de forma segura em qualquer Linux:
// - usa --no-sandbox (o Mint/Ubuntu novos bloqueiam o sandbox de apps instalados em /opt)
// - se fechar logo ao abrir (problema de placa de vídeo), tenta de novo sem aceleração
// - guarda o que aconteceu em ~/.cache/vibemusic-hub.log
const fs = require('fs'), path = require('path');
exports.default = async function (ctx) {
  if (ctx.electronPlatformName !== 'linux') return;
  const name = ctx.packager.executableName;
  const exe = path.join(ctx.appOutDir, name), real = exe + '.bin';
  fs.renameSync(exe, real);
  fs.writeFileSync(exe, `#!/bin/sh
DIR="$(dirname "$(readlink -f "$0")")"
BIN="$DIR/${name}.bin"
LOG="\${XDG_CACHE_HOME:-$HOME/.cache}/vibemusic-hub.log"
mkdir -p "$(dirname "$LOG")" 2>/dev/null
echo "== $(date) abrindo VibeMusic Hub" >> "$LOG"
START=$(date +%s)
"$BIN" --no-sandbox "$@" 2>> "$LOG"
CODE=$?
END=$(date +%s)
if [ "$CODE" -ne 0 ] && [ $((END - START)) -lt 15 ]; then
  echo "== saiu com codigo $CODE em menos de 15s; tentando sem aceleracao de video" >> "$LOG"
  exec "$BIN" --no-sandbox --disable-gpu "$@" 2>> "$LOG"
fi
exit $CODE
`, { mode: 0o755 });
  fs.chmodSync(exe, 0o755);
};
