#!/usr/bin/env bash
# Upload built icons to the R2 bucket behind cdn.codava.io.
#   payment-icons/<x.y.z>/  immutable, cached for a year
#   payment-icons/<x>/      follows the latest release of that major, kept in sync with --delete
#
# Usage: scripts/upload-cdn.sh <icons-dir> <version>
# Env:   R2_BUCKET, R2_ACCOUNT_ID, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY,
#        optional CDN_HOST + CLOUDFLARE_ZONE_ID + CLOUDFLARE_API_TOKEN to purge the major path.
set -euo pipefail

src="${1:?icons directory}"
version="${2:?version}"
major="${version%%.*}"
: "${R2_BUCKET:?}" "${R2_ACCOUNT_ID:?}" "${AWS_ACCESS_KEY_ID:?}" "${AWS_SECRET_ACCESS_KEY:?}"

export AWS_DEFAULT_REGION=auto
# R2 rejects the CRC checksums newer AWS CLI versions send by default.
export AWS_REQUEST_CHECKSUM_CALCULATION=when_required
export AWS_RESPONSE_CHECKSUM_VALIDATION=when_required
endpoint="https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com"

sync() {
  local dest="$1" cache="$2"; shift 2
  local ext type
  for pair in webp:image/webp png:image/png svg:image/svg+xml; do
    ext="${pair%%:*}"; type="${pair#*:}"
    aws s3 sync "$src" "s3://${R2_BUCKET}/${dest}" --endpoint-url "$endpoint" \
      --exclude '*' --include "*.${ext}" --content-type "$type" --cache-control "$cache" \
      --no-progress --only-show-errors "$@"
  done
}

sync "payment-icons/${version}" 'public, max-age=31536000, immutable'
sync "payment-icons/${major}" 'public, max-age=3600' --delete

if [[ -n "${CLOUDFLARE_ZONE_ID:-}" && -n "${CLOUDFLARE_API_TOKEN:-}" && -n "${CDN_HOST:-}" ]]; then
  curl -fsS -X POST "https://api.cloudflare.com/client/v4/zones/${CLOUDFLARE_ZONE_ID}/purge_cache" \
    -H "Authorization: Bearer ${CLOUDFLARE_API_TOKEN}" -H 'Content-Type: application/json' \
    --data "{\"prefixes\":[\"${CDN_HOST}/payment-icons/${major}/\"]}" > /dev/null
  echo "Purged ${CDN_HOST}/payment-icons/${major}/"
fi

echo "Uploaded ${version} to payment-icons/${version}/ and payment-icons/${major}/"
