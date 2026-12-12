#!/bin/sh
# Instala a última versão do VibeMusic Hub (Linux Mint, Ubuntu, Debian).
# Baixa o .deb e o SHA256SUMS.txt da mesma release para uma pasta temporária
# privada (mktemp) e só instala depois de conferir a soma SHA-256.
# Se a conferência falhar, nada é instalado.
set -eu
BASE="https://github.com/tonysantquees95-code/vibemusic-hub/releases/latest/download"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT INT TERM
echo "Baixando o VibeMusic Hub..."
curl -fL -o "$TMP/vibemusic-hub.deb" "$BASE/vibemusic-hub.deb"
curl -fL -o "$TMP/SHA256SUMS.txt" "$BASE/SHA256SUMS.txt"
echo "Conferindo a soma SHA-256..."
# Fica só com a linha do .deb e confere dentro da pasta temporária.
grep -E '^[0-9a-f]{64} [ *]vibemusic-hub\.deb$' "$TMP/SHA256SUMS.txt" > "$TMP/conferir.txt" || {
  echo "Erro: o SHA256SUMS.txt da release não traz a soma do vibemusic-hub.deb. Nada foi instalado." >&2
  exit 1
}
if ! (cd "$TMP" && sha256sum -c conferir.txt); then
  echo "Erro: a soma SHA-256 não confere. Nada foi instalado." >&2
  exit 1
fi
echo "Instalando (pode pedir sua senha)..."
sudo apt install -y "$TMP/vibemusic-hub.deb"
echo "Pronto! Procure por VibeMusic Hub no menu de aplicativos."
