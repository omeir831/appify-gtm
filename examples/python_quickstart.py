#!/usr/bin/env python3
"""Call the five Actors with the Python standard library only."""

from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.error
import urllib.request
from typing import Any

MAX_TOTAL_CHARGE_USD = 0.25
TIMEOUT_SECONDS = 300
API_BASE = "https://api.apify.com/v2/acts"

ACTORS = {
    "stores": "daftipul_studio~shopify-woocommerce-store-leads-live",
    "discover": "daftipul_studio~shopify-woocommerce-store-leads-live",
    "b2b": "daftipul_studio~b2b-website-contact-tech-enricher",
    "jobs": "daftipul_studio~multi-ats-career-jobs-hiring-intent",
    "pdf": "daftipul_studio~pdf-to-markdown-rag-extractor",
    "web": "daftipul_studio~fast-website-markdown-rag-crawler",
}


def die(message: str, code: int = 1) -> None:
    print(message, file=sys.stderr)
    raise SystemExit(code)


def token() -> str:
    value = os.environ.get("APIFY_TOKEN", "").strip()
    if not value:
        die('Set APIFY_TOKEN to your Apify API token. Example: export APIFY_TOKEN="<YOUR_APIFY_TOKEN>"')
    return value


def payloads() -> dict[str, dict[str, Any]]:
    pdf_url = os.environ.get("PDF_URL", "").strip()
    body: dict[str, Any] = {
        "stores": {
            "mode": "enrich_domains",
            "domains": ["allbirds.com", "brooklinen.com", "gymshark.com"],
            "platforms": ["shopify", "woocommerce"],
            "includeStatus": "active_only",
            "requireEmail": False,
            "enableEnrichment": True,
            "enableContactExtraction": True,
            "maxResults": 3,
        },
        "discover": {
            "mode": "discover",
            "keywords": ["specialty coffee"],
            "platforms": ["shopify"],
            "countries": ["US"],
            "includeStatus": "active_only",
            "maxResults": 3,
        },
        "b2b": {
            "domains": ["allbirds.com", "brooklinen.com", "gymshark.com"],
            "maxPagesPerDomain": 3,
            "includeDnsCheck": True,
            "includeTechStack": True,
            "requireContact": False,
        },
        "jobs": {
            "targets": ["lever:palantir", "lever:zoox"],
            "maxJobsPerCompany": 5,
            "includeFullDescription": False,
        },
        "web": {
            "startUrls": ["https://daftipul-actors.pages.dev/"],
            "maxPagesPerSite": 1,
            "maxTotalPages": 1,
            "maxDepth": 0,
            "useSitemap": False,
            "includeMarkdown": True,
            "includeChunks": True,
            "checkAiReadiness": True,
        },
    }
    if pdf_url:
        body["pdf"] = {
            "pdfUrls": [pdf_url],
            "includeMarkdown": True,
            "includeChunks": True,
        }
    return body


def run_actor(actor: str, payload: dict[str, Any], api_token: str) -> Any:
    url = (
        f"{API_BASE}/{actor}/run-sync-get-dataset-items"
        f"?maxTotalChargeUsd={MAX_TOTAL_CHARGE_USD}&format=json"
    )
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_token}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
            body = response.read().decode("utf-8")
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")
        die(f"Apify HTTP {exc.code} for {actor}: {detail[:500]}")
    except urllib.error.URLError as exc:
        die(f"Could not reach Apify for {actor}: {exc.reason}")
    try:
        return json.loads(body)
    except json.JSONDecodeError:
        die(f"Apify returned non-JSON for {actor}: {body[:300]}")


def run_target(name: str, api_token: str, body_by_target: dict[str, Any]) -> None:
    payload = body_by_target.get(name)
    if name == "pdf" and not payload:
        die("Set PDF_URL to a public PDF with a digital text layer. Image-only PDFs are skipped.")
    print(f"==> {ACTORS[name]}", file=sys.stderr)
    items = run_actor(ACTORS[name], payload, api_token)
    json.dump(items, sys.stdout, indent=2)
    sys.stdout.write("\n")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Run Apify GTM and RAG Actors. Each call sets maxTotalChargeUsd=0.25."
    )
    parser.add_argument(
        "target",
        choices=["stores", "discover", "b2b", "jobs", "pdf", "web", "all"],
        help="Which Actor run to execute",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    api_token = token()
    body_by_target = payloads()
    if args.target == "all":
        for name in ["stores", "discover", "b2b", "jobs", "pdf", "web"]:
            if name == "pdf" and not body_by_target.get("pdf"):
                print("Skipping pdf: set PDF_URL to include the PDF extractor.", file=sys.stderr)
                continue
            run_target(name, api_token, body_by_target)
        return
    run_target(args.target, api_token, body_by_target)


if __name__ == "__main__":
    main()
