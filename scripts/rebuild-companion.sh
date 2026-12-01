#!/usr/bin/env bash
# Bundle companion-kit (from sibling checkout) into assets/vendor/companion/.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
KIT="${COMPANION_KIT:-$HOME/workspace/companion-kit}"
OUT="$ROOT/assets/vendor/companion"
ENTRY="$KIT/.portfolio-companion-mount.jsx"

if [[ ! -d "$KIT/packages/react" ]]; then
  echo "companion-kit not found at $KIT" >&2
  exit 1
fi

mkdir -p "$OUT"
(cd "$KIT" && npm run build)

cp "$KIT/packages/core/src/styles.css" "$OUT/styles.css"
cp "$ROOT/scripts/companion-mount.jsx" "$ENTRY"
cleanup() { rm -f "$ENTRY"; }
trap cleanup EXIT

# Resolve React + workspace packages from the kit checkout.
(cd "$KIT" && npx --yes esbuild "$ENTRY" \
  --bundle \
  --format=iife \
  --jsx=automatic \
  --minify \
  --outfile="$OUT/companion.bundle.js")

echo "Wrote $OUT/companion.bundle.js and styles.css"
