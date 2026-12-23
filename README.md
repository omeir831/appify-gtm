# Apify GTM & RAG Workflows

Runnable curl, Python, Node.js, n8n, and MCP examples for five pay-per-event Apify Actors that collect store leads, B2B contacts, ATS jobs, and RAG-ready Markdown.

Maintained by the developer of these Actors (`daftipul_studio`). Running an Actor requires an Apify account. Billing is pay-per-event: there is no start fee, and dead, unreachable, or filtered rows are not charged.

Showcase: [daftipul-actors.pages.dev](https://daftipul-actors.pages.dev/) · [workflows](https://daftipul-actors.pages.dev/#workflows)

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
| [Shopify & WooCommerce Store Leads Scraper](https://apify.com/daftipul_studio/shopify-woocommerce-store-leads-live) | `CFg1u9jUliSkZwbXa` | `$0.0045` / live-verified store (`$4.50 / 1,000`) | Live-check a domain list, or discover stores by keyword and country |
| [B2B Website Email Finder & Tech Stack Enricher](https://apify.com/daftipul_studio/b2b-website-contact-tech-enricher) | `q6ZsoaUPJkj6cl5uY` | `$0.004` / domain (`$4.00 / 1,000`) | Public emails, MX/SPF/DMARC, and tech stack for a domain list |
| [Greenhouse, Lever & Ashby ATS Jobs Scraper](https://apify.com/daftipul_studio/multi-ats-career-jobs-hiring-intent) | `dWPFE3PFUjgYs5EV4` | `$0.0025` / live job (`$2.50 / 1,000`) | Hiring-intent roles from Greenhouse, Lever, Ashby, Workable, SmartRecruiters, Recruitee |
| [PDF to Markdown, Text & RAG Chunks Extractor](https://apify.com/daftipul_studio/pdf-to-markdown-rag-extractor) | `sqamrMQasgm2WmXwm` | `$0.003` / PDF, any page count (`$3.00 / 1,000`) | Digital PDFs to Markdown and overlapping RAG chunks |
| [Website to Markdown, RAG & AI-Readiness Crawler](https://apify.com/daftipul_studio/fast-website-markdown-rag-crawler) | `sfU3gQj3tctvtVeeq` | `$0.002` / page (`$2.00 / 1,000`) | HTTP crawl to Markdown, RAG chunks, `llms.txt` and `robots.txt` checks |

Store leads Actor build used in the 23 Dec 2026 enrichment run: `0.0.8`.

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

- [Checking and enriching Shopify and WooCommerce stores](https://dev.to/daftipul_studio/checking-and-enriching-a-list-of-shopify-and-woocommerce-stores-with-curl-jq-python-and-n8n-2hkh)
- [Collecting Greenhouse, Lever, and Ashby job boards](https://dev.to/daftipul_studio/collecting-and-normalizing-public-job-boards-from-greenhouse-lever-and-ashby-with-python-jq-and-o95)

## License

[MIT](LICENSE). Copyright (c) 2026 Omer Meir.
