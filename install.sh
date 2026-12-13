#!/bin/sh
# Instala o VibeMusic Hub detectando a família da distro.
# Baixa pacote + SHA256SUMS.txt para pasta temporária privada e só instala
# depois de conferir SHA-256. Se não conferir, nada é instalado.
set -eu
BASE="https://github.com/tonysantquees95-code/vibemusic-hub/releases/latest/download"
ARCH="$(uname -m)"
case "$ARCH" in
  x86_64|amd64) ;;
  *) echo "Arquitetura $ARCH ainda não tem pacote validado. Nada foi instalado." >&2; exit 1 ;;
esac

ID=""; ID_LIKE=""
if [ -r /etc/os-release ]; then
  # shellcheck disable=SC1091
  . /etc/os-release
  ID="${ID:-}"; ID_LIKE="${ID_LIKE:-}"
fi
FAMILY="other"
case " $ID $ID_LIKE " in
  *" debian "*|*" ubuntu "*|*" linuxmint "*) FAMILY="debian" ;;
  *" fedora "*|*" rhel "*|*" centos "*|*" opensuse "*|*" suse "*) FAMILY="rpm" ;;
esac
case "$FAMILY" in
  debian) FILE="vibemusic-hub.deb" ;;
  rpm) FILE="vibemusic-hub.rpm" ;;
  *) FILE="vibemusic-hub.AppImage" ;;
esac

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT INT TERM
echo "Detectado: ${PRETTY_NAME:-Linux} ($ARCH). Baixando $FILE..."
curl -fL -o "$TMP/$FILE" "$BASE/$FILE"
curl -fL -o "$TMP/SHA256SUMS.txt" "$BASE/SHA256SUMS.txt"
grep -E "^[0-9a-f]{64} [ *]$FILE$" "$TMP/SHA256SUMS.txt" > "$TMP/conferir.txt" || {
  echo "Erro: SHA256SUMS.txt não traz a soma de $FILE. Nada foi instalado." >&2; exit 1;
}
if ! (cd "$TMP" && sha256sum -c conferir.txt); then
  echo "Erro: SHA-256 não confere. Nada foi instalado." >&2; exit 1;
fi

case "$FAMILY" in
  debian)
    echo "Instalando .deb (pode pedir sua senha)..."
    sudo apt install -y "$TMP/$FILE"
    ;;
  rpm)
    echo "Instalando .rpm (pode pedir sua senha)..."
    if command -v dnf >/dev/null 2>&1; then sudo dnf install -y "$TMP/$FILE";
    elif command -v zypper >/dev/null 2>&1; then sudo zypper --non-interactive install --allow-unsigned-rpm "$TMP/$FILE";
    else echo "Gerenciador RPM não encontrado." >&2; exit 1; fi
    ;;
  *)
    mkdir -p "$HOME/.local/bin" "$HOME/.local/share/applications"
    cp "$TMP/$FILE" "$HOME/.local/bin/vibemusic-hub"
    chmod +x "$HOME/.local/bin/vibemusic-hub"
    cat > "$HOME/.local/share/applications/vibemusic-hub.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=VibeMusic Hub
Comment=Streamings oficiais e arquivos locais em um só app
Exec=$HOME/.local/bin/vibemusic-hub %F
Terminal=false
Categories=AudioVideo;Audio;Player;Music;
MimeType=audio/mpeg;audio/flac;audio/ogg;audio/opus;audio/wav;video/mp4;video/webm;video/x-matroska;
StartupWMClass=vibemusic-hub
EOF
    ;;
esac
echo "Pronto! Procure por VibeMusic Hub no menu de aplicativos."
