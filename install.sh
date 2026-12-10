#!/bin/sh
# Instala a última versão do VibeMusic Hub (Linux Mint, Ubuntu, Debian).
set -e
URL="https://github.com/tonysantquees95-code/vibemusic-hub/releases/latest/download/vibemusic-hub.deb"
echo "Baixando o VibeMusic Hub..."
curl -fL -o /tmp/vibemusic-hub.deb "$URL"
echo "Instalando (pode pedir sua senha)..."
sudo apt install -y /tmp/vibemusic-hub.deb
rm -f /tmp/vibemusic-hub.deb
echo "Pronto! Procure por VibeMusic Hub no menu de aplicativos."
