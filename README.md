# Apify GTM & RAG Workflows

[![DafTipul GTM & RAG Actors on Glama](https://glama.ai/mcp/connectors/io.github.omeir831/daftipul-gtm-rag/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.omeir831/daftipul-gtm-rag)
[![PDF to Markdown & RAG Chunks on Glama](https://glama.ai/mcp/connectors/io.github.omeir831/pdf-to-markdown-rag/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.omeir831/pdf-to-markdown-rag)
[![Live-Verified in Awesome MCP Servers](https://img.shields.io/badge/Live_Verified-Awesome_MCP_Servers-16a34a?style=flat-square&logo=github)](https://buttercannfly.github.io/awesome/mcp-servers/)
[![Live-Verified in Awesome AI DevTools](https://img.shields.io/badge/Live_Verified-Awesome_AI_DevTools-16a34a?style=flat-square&logo=github)](https://buttercannfly.github.io/awesome/ai-devtools/)



Runnable curl, Python, Node.js, n8n, and MCP examples for five pay-per-event Apify Actors that collect store leads, B2B contacts, ATS jobs, and RAG-ready Markdown.

Maintained by the developer of these Actors (`daftipul_studio`). Running an Actor requires an Apify account. Billing is pay-per-event: there is no start fee, and dead, unreachable, or filtered rows are not charged.

Showcase: [daftipul-actors.pages.dev](https://daftipul-actors.pages.dev/) · [workflows](https://daftipul-actors.pages.dev/#workflows) · [free 25-store sample CSV](https://daftipul-actors.pages.dev/samples/pickleball-us-klaviyo-25-stores.csv)

## Architecture

```mermaid
flowchart LR
  subgraph clients [Clients]
    curl[curl]
    py[Python stdlib]
    node[Node.js fetch]
    n8n[n8n workflows]
    mcp[Apify MCP]
  end

  api["Apify run-sync-get-dataset-items<br/>maxTotalChargeUsd=0.25"]

  subgraph actors [Actors]
    stores[Store leads]
    b2b[B2B enricher]
    jobs[ATS jobs]
    pdf[PDF extractor]
    web[Website crawler]
  end

  sheets[Google Sheets]
  slack[Slack]
  rag[Markdown and RAG chunks]

  curl --> api
  py --> api
  node --> api
  n8n --> api
  mcp --> api
  api --> stores
  api --> b2b
  api --> jobs
  api --> pdf
  api --> web
  stores --> sheets
  b2b --> sheets
  jobs --> sheets
  jobs --> slack
  pdf --> rag
  web --> rag
```

## Actors

Prices below are Free-plan rates verified on 23 Dec 2026. Paid-plan rates are in [docs/pricing-and-benchmarks.md](docs/pricing-and-benchmarks.md).

| Actor | ID | Free plan | Best use case |
| --- | --- | --- | --- |
| [Shopify & WooCommerce Store Leads Scraper](https://apify.com/daftipul_studio/shopify-woocommerce-store-leads-live?utm_source=github&utm_medium=actor) | `CFg1u9jUliSkZwbXa` | `$0.0045` / live-verified store (`$4.50 / 1,000`) | Live-check a domain list, or discover stores by keyword and country |
| [B2B Website Email Finder & Tech Stack Enricher](https://apify.com/daftipul_studio/b2b-website-contact-tech-enricher?utm_source=github&utm_medium=actor) | `q6ZsoaUPJkj6cl5uY` | `$0.004` / domain (`$4.00 / 1,000`) | Public emails, MX/SPF/DMARC, and tech stack for a domain list |
| [Greenhouse, Lever & Ashby ATS Jobs Scraper](https://apify.com/daftipul_studio/multi-ats-career-jobs-hiring-intent?utm_source=github&utm_medium=actor) | `dWPFE3PFUjgYs5EV4` | `$0.002` / live job (`$2.00 / 1,000`; `$0.0014` on Business plan) | Hiring-intent roles from Greenhouse, Lever, Ashby, Workable, SmartRecruiters, Recruitee |
| [PDF to Markdown, Text & RAG Chunks Extractor](https://apify.com/daftipul_studio/pdf-to-markdown-rag-extractor?utm_source=github&utm_medium=actor) | `sqamrMQasgm2WmXwm` | `$0.003` / PDF, any page count (`$3.00 / 1,000`) | Digital PDFs to Markdown and overlapping RAG chunks |
| [Website to Markdown, RAG & AI-Readiness Crawler](https://apify.com/daftipul_studio/fast-website-markdown-rag-crawler?utm_source=github&utm_medium=actor) | `sfU3gQj3tctvtVeeq` | `$0.002` / page (`$2.00 / 1,000`) | HTTP crawl to Markdown, RAG chunks, `llms.txt` and `robots.txt` checks |

Store leads Actor build used in the 23 Dec 2026 enrichment run: `0.0.8`. Latest published build (checked 25 Dec 2026): `0.0.10`.

## Pricing comparison

Free-plan prices read from the public Apify API on 23 Dec 2026. Competitor prices can change.

| Task | Actor | Price per result | Start fee | Notes |
| --- | --- | --- | --- | --- |
| PDF to Markdown | [daftipul_studio/pdf-to-markdown-rag-extractor](https://apify.com/daftipul_studio/pdf-to-markdown-rag-extractor?utm_source=github&utm_medium=actor) | `$0.003` / PDF, any page count | `$0` | Scanned, empty, non-PDF and dead links cost `$0`. Mixed PDFs list low-text pages in `lowTextPages` (v0.0.4). |
| PDF to Markdown | [gochujang/pdf-text-extractor](https://apify.com/gochujang/pdf-text-extractor) | `$0.005` / PDF + `$0.001` / page | `$0.001` | Includes OCR. |
| PDF to Markdown | [automation-lab/pdf-text-extractor](https://apify.com/automation-lab/pdf-text-extractor) | `$0.003` / PDF | `$0.005` | No reviews yet. From 31 Dec 2026 a scheduled change adds `$0.00003` per page after page 50. |
| Store leads | [daftipul_studio/shopify-woocommerce-store-leads-live](https://apify.com/daftipul_studio/shopify-woocommerce-store-leads-live?utm_source=github&utm_medium=actor) | `$0.0045` / live-verified store | `$0` | Catalog data, detected apps and public contacts included. Dead or filtered rows cost `$0`. |
| Store leads | [clearpath/shopify-store-leads](https://apify.com/clearpath/shopify-store-leads) | `$0.00499` / lead + `$0.00001` / result | `$0.00005` | Rated 3.3 from 5 reviews. |
| Store leads | [pnda/shopify-woocommerce-stores](https://apify.com/pnda/shopify-woocommerce-stores) | `$0.005` / store | `$0.005` | Rated 3.0 from 9 reviews. |
| ATS jobs | [daftipul_studio/multi-ats-career-jobs-hiring-intent](https://apify.com/daftipul_studio/multi-ats-career-jobs-hiring-intent?utm_source=github&utm_medium=actor) | `$0.002` / live job (Free plan; `$0.0014` Business) | `$0` | Greenhouse, Lever, Ashby, Workable, SmartRecruiters, Recruitee; hiring-intent category on every job. |
| ATS jobs | [yugenox/ats-jobs-search](https://apify.com/yugenox/ats-jobs-search) | `$0.002` / job | `$0` | Same `$0.002` / job on Free plan; DafTipul is `$0.0014` on Business. |

## Sample output

Captured on 23 Dec 2026 from runs of the current Actor code on public inputs. Long text is shortened with `…`, and some fields are left out for readability. Nothing was edited.

### Mixed digital and scanned PDF (`pdf-to-markdown-rag-extractor` v0.0.4)

Input: the public `bitcoin.org/bitcoin.pdf` with page 5 replaced by a 150-dpi image of the same page, to reproduce a mixed digital and scanned PDF. `includePages: true`.

```json
{
  "fileName": "bitcoin-with-scanned-page5.pdf",
  "title": "Bitcoin: A Peer-to-Peer Electronic Cash System",
  "totalPages": 9,
  "extractedPages": 9,
  "wordCount": 3181,
  "isLikelyScanned": false,
  "hasLowTextPages": true,
  "lowTextPagesCount": 1,
  "lowTextPages": [
    { "pageNumber": 5, "charCount": 0, "wordCount": 0 }
  ],
  "pages": [
    { "pageNumber": 4, "wordCount": 487, "charCount": 2770, "markdown": "New transaction broadcasts do not…" },
    { "pageNumber": 5, "wordCount": 0, "charCount": 0, "isLowText": true, "markdown": "" },
    { "pageNumber": 6, "wordCount": 444, "charCount": 2624, "markdown": "## 10. Privacy\n\nThe traditional…" }
  ],
  "chunks": [
    {
      "chunkIndex": 13,
      "startPage": 4,
      "endPage": 6,
      "estimatedTokens": 328,
      "heading": "10. Privacy",
      "lowTextPageNumbers": [5],
      "text": "…storage should not be a problem even if the block headers must be kept in memory.\n\n## 10. Privacy\n\nThe traditional…"
    }
  ],
  "chunkCount": 20
}
```

The document is not scanned overall (`isLikelyScanned: false`), but page 5 is listed in `lowTextPages`, flagged with `isLowText`, and marked on the chunk that covers it, so only that page needs OCR. The Actor has no OCR; fully scanned PDFs are skipped at `$0`. Route on the top-level `lowTextPages`: scanned pages before the first or after the last page with text are not inside any chunk range.

### Shopify store with Klaviyo detected

```json
{
  "domain": "glossier.com",
  "url": "https://www.glossier.com/en-il",
  "storeName": "Glossier",
  "platform": "shopify",
  "status": "active",
  "httpStatus": 200,
  "country": "US",
  "currency": "USD",
  "email": "gteam@glossier.com",
  "emails": [
    "gteam@glossier.com",
    "brand@glossier.com",
    "press@glossier.com"
  ],
  "productCount": 102,
  "sampleProducts": [
    {
      "title": "Field Greens Blanket"
    },
    {
      "title": "Terrazzo Hoodie"
    },
    {
      "title": "Priming Moisturizer Balance"
    }
  ],
  "apps": [
    "Klaviyo",
    "Yotpo",
    "Gorgias",
    "Recharge",
    "OneTrust",
    "Shop Pay",
    "PayPal"
  ],
  "appCount": 7,
  "theme": "12/23 | End of Season Sale 3.55.0",
  "myshopifyDomain": "glossier-admin.myshopify.com"
}
```

### llms.txt audit and AI crawler check

```json
{
  "url": "https://docs.apify.com/api",
  "title": "Apify Documentation",
  "httpStatus": 200,
  "extractionMethod": "readability",
  "wordCount": 172,
  "estimatedTokens": 314,
  "chunkCount": 2,
  "hasLlmsTxt": true,
  "hasLlmsFullTxt": true,
  "llmsTxtUrl": "https://docs.apify.com/llms.txt",
  "robotsTxtPresent": true,
  "aiBotAccess": {
    "GPTBot": "allowed",
    "ClaudeBot": "allowed",
    "PerplexityBot": "allowed",
    "Google-Extended": "allowed"
  },
  "hasJsonLd": false,
  "aiReadinessScore": 80,
  "markdown": "[code fence]\n# Prepare Actor input and run it synchronously\necho '{ \"searchStringsArray\": [\"Apify\"] }' |\n…",
  "chunks": [
    {
      "chunkIndex": 0,
      "heading": "Prepare Actor input and run it synchronously",
      "estimatedTokens": 191
    }
  ]
}
```

### ATS job with hiring-intent tag

```json
{
  "companyName": "Zoox",
  "atsProvider": "lever",
  "boardSlug": "zoox",
  "title": "Manager, Sensors Systems Engineering",
  "department": "Advanced Hardware Engineering",
  "location": "Foster City, CA",
  "workplaceType": "onsite",
  "employmentType": "full_time",
  "seniority": "lead_manager",
  "hiringIntentCategory": "engineering_ai",
  "salaryMin": 259000,
  "salaryMax": 311000,
  "salaryCurrency": "USD",
  "salaryPeriod": "year",
  "jobUrl": "https://jobs.lever.co/zoox/066e1a12-11c2-44fc-9c21-9a41332cadf2",
  "postedAt": "2026-12-23T18:31:11.803Z"
}
```

## Three-line quickstart

```bash
export APIFY_TOKEN="<YOUR_APIFY_TOKEN>"
curl -s -X POST "https://api.apify.com/v2/acts/daftipul_studio~pdf-to-markdown-rag-extractor/run-sync-get-dataset-items?maxTotalChargeUsd=0.25" \
  -H "Authorization: Bearer $APIFY_TOKEN" -H "Content-Type: application/json" -d '{"pdfUrls":["https://bitcoin.org/bitcoin.pdf"],"includePages":true}'
```

MCP clients can use the same Actors as tools: `https://mcp.apify.com/?tools=daftipul_studio/pdf-to-markdown-rag-extractor` (OAuth, or `Authorization: Bearer <YOUR_APIFY_TOKEN>`).

## Quick start

```bash
export APIFY_TOKEN="<YOUR_APIFY_TOKEN>"

# curl
chmod +x examples/curl-quickstart.sh
./examples/curl-quickstart.sh stores

# Python 3 standard library
python3 examples/python_quickstart.py jobs

# Node.js 18+ (native fetch, no npm install)
node examples/node_quickstart.mjs web
```

Targets: `stores`, `discover`, `b2b`, `jobs`, `pdf`, `web`, `all`. The `pdf` target needs `PDF_URL`. Every request sets `maxTotalChargeUsd=0.25`. Details: [examples/README.md](examples/README.md).

Send the token as `Authorization: Bearer <YOUR_APIFY_TOKEN>`. Do not put it in the query string.

### curl

```bash
curl --fail-with-body -sS -X POST \
  "https://api.apify.com/v2/acts/daftipul_studio~shopify-woocommerce-store-leads-live/run-sync-get-dataset-items?maxTotalChargeUsd=0.25&format=json" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"mode":"enrich_domains","domains":["allbirds.com","brooklinen.com","gymshark.com"],"includeStatus":"active_only","maxResults":3}'
```

### Python

```python
import json, os, urllib.request

token = os.environ["APIFY_TOKEN"]
url = (
    "https://api.apify.com/v2/acts/daftipul_studio~multi-ats-career-jobs-hiring-intent/"
    "run-sync-get-dataset-items?maxTotalChargeUsd=0.25&format=json"
)
payload = {"targets": ["lever:palantir", "lever:zoox"], "maxJobsPerCompany": 5}
req = urllib.request.Request(
    url,
    data=json.dumps(payload).encode(),
    headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
    method="POST",
)
with urllib.request.urlopen(req, timeout=300) as response:
    jobs = json.load(response)
print(len(jobs))
```

### Node.js

```javascript
const token = process.env.APIFY_TOKEN;
const url =
  "https://api.apify.com/v2/acts/daftipul_studio~b2b-website-contact-tech-enricher/" +
  "run-sync-get-dataset-items?maxTotalChargeUsd=0.25&format=json";
const response = await fetch(url, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    domains: ["allbirds.com", "brooklinen.com", "gymshark.com"],
    maxPagesPerDomain: 3,
    includeDnsCheck: true,
    includeTechStack: true,
  }),
});
console.log(await response.json());
```

## n8n

Three importable workflows live in [n8n-workflows/](n8n-workflows/). Each Apify HTTP node already includes `maxTotalChargeUsd=0.25`.

1. In n8n, choose **Import from file** and select one JSON file from `n8n-workflows/`.
2. Create a Header Auth credential: Name `Authorization`, Value `Bearer <YOUR_APIFY_TOKEN>`. Attach it to the Actor HTTP node. Connect Google Sheets, and Slack for the hiring monitor. Create the header rows listed in [n8n-workflows/README.md](n8n-workflows/README.md).
3. Replace the sample domains or boards, then run manually once.

Do not paste the token into a node field or the request URL.

## Apify MCP

Endpoint (OAuth, or `Authorization: Bearer <YOUR_APIFY_TOKEN>`):

```
https://mcp.apify.com/?tools=daftipul_studio/shopify-woocommerce-store-leads-live,daftipul_studio/b2b-website-contact-tech-enricher,daftipul_studio/multi-ats-career-jobs-hiring-intent,daftipul_studio/pdf-to-markdown-rag-extractor,daftipul_studio/fast-website-markdown-rag-crawler
```

Config file: [examples/mcp-config.json](examples/mcp-config.json). Client setup: [examples/README.md](examples/README.md).

## Verified runs (23 Dec 2026)

| Run | Result |
| --- | --- |
| Store enrichment, build `0.0.8`: `allbirds.com`, `brooklinen.com`, `gymshark.com` | All active, HTTP 200. Catalog counts 250, 275, and 1,000 products. 6–9 detected apps each. |
| Klaviyo stores: `glossier.com`, `vervecoffee.com`, `fellowproducts.com` | HTTP 200. 117, 179, and 250 products. Klaviyo detected. Public email on each. |
| Keyword discovery: `specialty coffee`, US, Shopify | Checked 28 candidates, filtered out 25, returned 3 active US stores: `sunblisscafe.com` (19 products), `madebyfressko.com` (323), `blackriflecoffee.com` (317). |
| Lever jobs: `lever:palantir`, `lever:zoox`, `maxJobsPerCompany: 5` | 10 jobs (5 per company). Live ATS test run cost `$0.001` in `24s`. |

`creators.n8n.io` Template #26174 is under review.

## Limitations

| Constraint | What to do |
| --- | --- |
| Shopify `/products.json` returns at most 250 products per page. `productCount: 250` can mean 250 or more. Bare domains and `www` redirects both matter. | Treat 250 as a lower bound. Normalize hostnames before enrichment. |
| Discovery mode filters strictly on country and platform, so a run can return fewer rows than `maxResults`. | Use `enrich_domains` when you already have a domain list. |
| Contacts are public only. Not every store or company publishes an email or phone. | Leave `requireEmail` / `requireContact` off unless you can drop rows without contacts. |
| Jobs `postedWithinDays` keeps roles **posted or updated** inside the window. | Compare `postedAt` and `updatedAt` when you need strictly newly posted roles. |
| The PDF Actor reads digital text layers only. No OCR. Image-only PDFs are skipped at no charge. | Use a digital PDF, or OCR the file before extraction. |
| The website crawler uses plain HTTP. No JavaScript rendering. It checks `llms.txt` and `robots.txt` AI-bot rules. | Point it at server-rendered pages, docs, and blogs. |

Full notes: [docs/limitations-and-edge-cases.md](docs/limitations-and-edge-cases.md).

## Guides

- [Verify a Shopify and WooCommerce store list before outreach](https://daftipul-studio.hashnode.dev/verify-a-shopify-and-woocommerce-store-list-before-outreach-live-status-platform-apps-and-public-contacts)
- [Track hiring intent across Greenhouse, Lever and Ashby without headless browsers](https://daftipul-studio.hashnode.dev/track-hiring-intent-across-greenhouse-lever-and-ashby-without-headless-browsers)
- [Route PDF pages before you pay for OCR: blank vs scanned vs dense tables](https://daftipul-studio.hashnode.dev/route-pdf-pages-before-you-pay-for-ocr-blank-vs-scanned-vs-dense-tables-per-page)
- [We audited 50 dev, SaaS and AI sites for llms.txt and AI crawler rules](https://daftipul-studio.hashnode.dev/we-audited-50-dev-saas-ai-sites-for-llms-txt-and-ai-crawler-rules-dec-23-2026)
- [Why mixed digital and scanned PDFs silently break RAG pipelines](https://daftipul-studio.hashnode.dev/why-mixed-digital-and-scanned-pdfs-silently-break-rag-pipelines-and-the-per-page-fix-we-shipped-in-v0-0-4)
- [What a 25-store niche sample list looks like, counted column by column](https://daftipul-studio.hashnode.dev/what-a-25-store-niche-sample-list-looks-like-pickleball-klaviyo)

## License

[MIT](LICENSE). Copyright (c) 2026 Omer Meir.
