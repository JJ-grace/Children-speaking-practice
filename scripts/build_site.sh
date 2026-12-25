#!/usr/bin/env bash
# Makes the folder that Cloudflare serves: only what the app loads (no tests, scripts,
# screenshots or notes), with the same build stamp as .github/workflows/pages.yml.
#
#   bash scripts/build_site.sh [out folder, default dist]
#
# wrangler.jsonc runs it before each deploy. GitHub Pages does not use it.
set -euo pipefail

SRC="${SITE_SRC:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
OUT="${1:-$SRC/dist}"
SHA="${WORKERS_CI_COMMIT_SHA:-${GITHUB_SHA:-$(git -C "$SRC" rev-parse HEAD)}}"
BUILD="${SHA::12}"
MOST=20000            # files per version on Cloudflare's free plan
BIGGEST=26214400      # 25 MiB per file

case "$OUT" in ""|/|"$SRC") echo "refusing to write to '$OUT'" >&2; exit 1 ;; esac
rm -rf -- "$OUT"
mkdir -p -- "$OUT"
for part in index.html css js img audio; do cp -R -- "$SRC/$part" "$OUT/$part"; done
find "$OUT" -name '.*' -type f -delete

# The same stamp as pages.yml (tests/build-site.test.js holds the two together).
sed -i -E "s#((src|href)=\"(js|css)/[^\"?]+)\"#\1?v=${BUILD}\"#g" "$OUT/index.html"
sed -i "s#<meta name=\"app-build\" content=\"dev\">#<meta name=\"app-build\" content=\"${BUILD}\">#" "$OUT/index.html"
printf '{"build":"%s"}\n' "$BUILD" > "$OUT/version.json"
grep -q "content=\"${BUILD}\"" "$OUT/index.html"
grep -q "js/app.js?v=${BUILD}" "$OUT/index.html"

# js and css carry ?v=<build>. A recording can be made again under the same name
# (generate_audio.py --renormalize), so phones keep one for a day, not for good. Everything else
# is asked for again and answered "unchanged" when it is (Cloudflare's default), so a redrawn
# picture shows at once.
cat > "$OUT/_headers" <<'HEADERS'
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
/audio/clips/*
  Cache-Control: public, max-age=86400
/audio/taigi/*
  Cache-Control: public, max-age=86400
/js/*
  Cache-Control: public, max-age=86400
/css/*
  Cache-Control: public, max-age=86400
HEADERS

COUNT="$(find "$OUT" -type f | wc -l | tr -d ' ')"
BIG="$(find "$OUT" -type f -size +"${BIGGEST}c")"
echo "build ${BUILD}: ${COUNT} files, $(du -sh "$OUT" | cut -f1)"
if [ -n "$BIG" ]; then echo "larger than 25 MiB:" >&2; echo "$BIG" >&2; exit 1; fi
if [ "$COUNT" -gt "$MOST" ]; then echo "${COUNT} files: Cloudflare's free plan takes ${MOST}." >&2; exit 1; fi
if [ "$COUNT" -gt $((MOST * 9 / 10)) ]; then echo "WARNING: ${COUNT} of ${MOST} files used." >&2; fi
