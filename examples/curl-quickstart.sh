#!/usr/bin/env bash
# Run one of the five Actors through Apify's sync dataset endpoint.
# Requires: APIFY_TOKEN, curl. Optional: PDF_URL (required for the pdf target).
set -euo pipefail

MAX_TOTAL_CHARGE_USD="0.25"
API_BASE="https://api.apify.com/v2/acts"
TARGET="${1:-}"

usage() {
  cat <<'EOF'
Usage: APIFY_TOKEN=... ./examples/curl-quickstart.sh <target>

Targets:
  stores     Enrich allbirds.com, brooklinen.com, gymshark.com
  discover   Keyword discovery: specialty coffee, US, Shopify
  b2b        Enrich allbirds.com, brooklinen.com, gymshark.com
  jobs       lever:palantir and lever:zoox, max 5 jobs per company
  pdf        Extract PDF_URL (required environment variable)
  web        Crawl https://daftipul-actors.pages.dev/ (1 page)
  all        Run every target; skip pdf unless PDF_URL is set

Each request sets maxTotalChargeUsd=0.25.
EOF
}

need_token() {
  if [[ -z "${APIFY_TOKEN:-}" ]]; then
    echo "Set APIFY_TOKEN to your Apify API token. Do not put the token in the URL." >&2
    exit 1
  fi
}

run_actor() {
  local actor="$1"
  local payload="$2"
  local url="${API_BASE}/${actor}/run-sync-get-dataset-items?maxTotalChargeUsd=${MAX_TOTAL_CHARGE_USD}&format=json"

  echo "==> ${actor}" >&2
  curl --fail-with-body -sS -X POST "${url}" \
    -H "Authorization: Bearer ${APIFY_TOKEN}" \
    -H "Content-Type: application/json" \
    -d "${payload}"
  echo
}

run_stores() {
  run_actor "daftipul_studio~shopify-woocommerce-store-leads-live" "$(cat <<'EOF'
{
  "mode": "enrich_domains",
  "domains": ["allbirds.com", "brooklinen.com", "gymshark.com"],
  "platforms": ["shopify", "woocommerce"],
  "includeStatus": "active_only",
  "requireEmail": false,
  "enableEnrichment": true,
  "enableContactExtraction": true,
  "maxResults": 3
}
EOF
)"
}

run_discover() {
  run_actor "daftipul_studio~shopify-woocommerce-store-leads-live" "$(cat <<'EOF'
{
  "mode": "discover",
  "keywords": ["specialty coffee"],
  "platforms": ["shopify"],
  "countries": ["US"],
  "includeStatus": "active_only",
  "maxResults": 3
}
EOF
)"
}

run_b2b() {
  run_actor "daftipul_studio~b2b-website-contact-tech-enricher" "$(cat <<'EOF'
{
  "domains": ["allbirds.com", "brooklinen.com", "gymshark.com"],
  "maxPagesPerDomain": 3,
  "includeDnsCheck": true,
  "includeTechStack": true,
  "requireContact": false
}
EOF
)"
}

run_jobs() {
  run_actor "daftipul_studio~multi-ats-career-jobs-hiring-intent" "$(cat <<'EOF'
{
  "targets": ["lever:palantir", "lever:zoox"],
  "maxJobsPerCompany": 5,
  "includeFullDescription": false
}
EOF
)"
}

run_pdf() {
  if [[ -z "${PDF_URL:-}" ]]; then
    echo "Set PDF_URL to a public PDF with a digital text layer. Image-only PDFs are skipped." >&2
    exit 1
  fi
  local payload
  payload="$(PDF_URL="${PDF_URL}" python3 -c 'import json,os; print(json.dumps({"pdfUrls":[os.environ["PDF_URL"]],"includeMarkdown":True,"includeChunks":True}))')"
  run_actor "daftipul_studio~pdf-to-markdown-rag-extractor" "${payload}"
}

run_web() {
  run_actor "daftipul_studio~fast-website-markdown-rag-crawler" "$(cat <<'EOF'
{
  "startUrls": ["https://daftipul-actors.pages.dev/"],
  "maxPagesPerSite": 1,
  "maxTotalPages": 1,
  "maxDepth": 0,
  "useSitemap": false,
  "includeMarkdown": true,
  "includeChunks": true,
  "checkAiReadiness": true
}
EOF
)"
}

run_all() {
  run_stores
  run_discover
  run_b2b
  run_jobs
  if [[ -n "${PDF_URL:-}" ]]; then
    run_pdf
  else
    echo "Skipping pdf: set PDF_URL to include the PDF extractor." >&2
  fi
  run_web
}

if [[ -z "${TARGET}" || "${TARGET}" == "-h" || "${TARGET}" == "--help" ]]; then
  usage
  exit 0
fi

need_token

case "${TARGET}" in
  stores) run_stores ;;
  discover) run_discover ;;
  b2b) run_b2b ;;
  jobs) run_jobs ;;
  pdf) run_pdf ;;
  web) run_web ;;
  all) run_all ;;
  *)
    echo "Unknown target: ${TARGET}" >&2
    usage >&2
    exit 1
    ;;
esac
