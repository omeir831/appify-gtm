#!/usr/bin/env node
/**
 * Call the five Actors with Node.js 18+ native fetch. No npm dependencies.
 * Usage: APIFY_TOKEN=... node examples/node_quickstart.mjs <stores|discover|b2b|jobs|pdf|web|all>
 */

const MAX_TOTAL_CHARGE_USD = 0.25;
const TIMEOUT_MS = 300_000;
const API_BASE = "https://api.apify.com/v2/acts";
const TARGETS = ["stores", "discover", "b2b", "jobs", "pdf", "web", "all"];

const ACTORS = {
  stores: "daftipul_studio~shopify-woocommerce-store-leads-live",
  discover: "daftipul_studio~shopify-woocommerce-store-leads-live",
  b2b: "daftipul_studio~b2b-website-contact-tech-enricher",
  jobs: "daftipul_studio~multi-ats-career-jobs-hiring-intent",
  pdf: "daftipul_studio~pdf-to-markdown-rag-extractor",
  web: "daftipul_studio~fast-website-markdown-rag-crawler",
};

function usage() {
  console.error(
    "Usage: APIFY_TOKEN=... node examples/node_quickstart.mjs <stores|discover|b2b|jobs|pdf|web|all>"
  );
}

function payloads() {
  const pdfUrl = (process.env.PDF_URL || "").trim();
  return {
    stores: {
      mode: "enrich_domains",
      domains: ["allbirds.com", "brooklinen.com", "gymshark.com"],
      platforms: ["shopify", "woocommerce"],
      includeStatus: "active_only",
      requireEmail: false,
      enableEnrichment: true,
      enableContactExtraction: true,
      maxResults: 3,
    },
    discover: {
      mode: "discover",
      keywords: ["specialty coffee"],
      platforms: ["shopify"],
      countries: ["US"],
      includeStatus: "active_only",
      maxResults: 3,
    },
    b2b: {
      domains: ["allbirds.com", "brooklinen.com", "gymshark.com"],
      maxPagesPerDomain: 3,
      includeDnsCheck: true,
      includeTechStack: true,
      requireContact: false,
    },
    jobs: {
      targets: ["lever:palantir", "lever:zoox"],
      maxJobsPerCompany: 5,
      includeFullDescription: false,
    },
    pdf: pdfUrl
      ? {
          pdfUrls: [pdfUrl],
          includeMarkdown: true,
          includeChunks: true,
        }
      : null,
    web: {
      startUrls: ["https://daftipul-actors.pages.dev/"],
      maxPagesPerSite: 1,
      maxTotalPages: 1,
      maxDepth: 0,
      useSitemap: false,
      includeMarkdown: true,
      includeChunks: true,
      checkAiReadiness: true,
    },
  };
}

async function runActor(actor, payload, token) {
  const url =
    `${API_BASE}/${actor}/run-sync-get-dataset-items` +
    `?maxTotalChargeUsd=${MAX_TOTAL_CHARGE_USD}&format=json`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch (error) {
    const reason = error && error.name === "AbortError" ? "request timed out" : String(error);
    throw new Error(`Could not reach Apify for ${actor}: ${reason}`);
  } finally {
    clearTimeout(timer);
  }

  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Apify HTTP ${response.status} for ${actor}: ${text.slice(0, 500)}`);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Apify returned non-JSON for ${actor}: ${text.slice(0, 300)}`);
  }
}

async function runTarget(name, token, bodyByTarget) {
  const payload = bodyByTarget[name];
  if (name === "pdf" && !payload) {
    throw new Error(
      "Set PDF_URL to a public PDF with a digital text layer. Image-only PDFs are skipped."
    );
  }
  console.error(`==> ${ACTORS[name]}`);
  const items = await runActor(ACTORS[name], payload, token);
  process.stdout.write(`${JSON.stringify(items, null, 2)}\n`);
}

async function main() {
  const target = process.argv[2];
  if (!target || target === "-h" || target === "--help") {
    usage();
    process.exit(target ? 0 : 1);
  }
  if (!TARGETS.includes(target)) {
    console.error(`Unknown target: ${target}`);
    usage();
    process.exit(1);
  }

  const token = (process.env.APIFY_TOKEN || "").trim();
  if (!token) {
    console.error('Set APIFY_TOKEN to your Apify API token. Example: export APIFY_TOKEN="<YOUR_APIFY_TOKEN>"');
    process.exit(1);
  }

  const bodyByTarget = payloads();
  if (target === "all") {
    for (const name of ["stores", "discover", "b2b", "jobs", "pdf", "web"]) {
      if (name === "pdf" && !bodyByTarget.pdf) {
        console.error("Skipping pdf: set PDF_URL to include the PDF extractor.");
        continue;
      }
      await runTarget(name, token, bodyByTarget);
    }
    return;
  }
  await runTarget(target, token, bodyByTarget);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
