# Pricing and verified runs

Figures on this page were verified on 23 Dec 2026. Running an Actor requires an Apify account. Billing is pay-per-event. There is no start fee. Dead, unreachable, or filtered rows are not charged.

## Unit prices

Prices are per billed event. The `/ 1,000` columns are the same rates scaled to 1,000 events.

| Actor | Event | Free | Paid plans |
| --- | --- | --- | --- |
| Shopify & WooCommerce Store Leads Scraper (`CFg1u9jUliSkZwbXa`) | live-verified store | `$0.0045` (`$4.50 / 1,000`) | `$4.05 / $3.83 / $3.60` per 1,000 |
| B2B Website Email Finder & Tech Stack Enricher (`q6ZsoaUPJkj6cl5uY`) | domain | `$0.004` (`$4.00 / 1,000`) | `$3.60 / $3.40 / $3.20` per 1,000 |
| Greenhouse, Lever & Ashby ATS Jobs Scraper (`dWPFE3PFUjgYs5EV4`) | live job | `$0.0025` (`$2.50 / 1,000`) | `$2.25 / $2.13 / $2.00` per 1,000 |
| PDF to Markdown, Text & RAG Chunks Extractor (`sqamrMQasgm2WmXwm`) | PDF, any page count | `$0.003` (`$3.00 / 1,000`) | `$2.70 / $2.55 / $2.40` per 1,000 |
| Website to Markdown, RAG & AI-Readiness Crawler (`sfU3gQj3tctvtVeeq`) | page | `$0.002` (`$2.00 / 1,000`) | `$1.80 / $1.70 / $1.60` per 1,000 |

Store leads Actor build used in the enrichment run below: `0.0.8`.

## Cost cap

The examples, n8n workflows, and README snippets set:

```
maxTotalChargeUsd=0.25
```

on `run-sync-get-dataset-items`. Keep the cap in place until you know how many billable events a list produces. Filtered or failed rows are not charged.

## Verified runs (23 Dec 2026)

### Store enrichment (build `0.0.8`)

Input domains: `allbirds.com`, `brooklinen.com`, `gymshark.com`.

| Domain | Status | HTTP | Catalog | Detected apps |
| --- | --- | --- | --- | --- |
| `allbirds.com` | active | 200 | 250 products | 6–9 |
| `brooklinen.com` | active | 200 | 275 products | 6–9 |
| `gymshark.com` | active | 200 | 1,000 products | 6–9 |

The source note records 6–9 detected apps each. It does not break the count out per domain.

Shopify `/products.json` returns at most 250 products per page, so `productCount: 250` can mean 250 or more. See [limitations-and-edge-cases.md](limitations-and-edge-cases.md).

### Klaviyo stores

Input domains: `glossier.com`, `vervecoffee.com`, `fellowproducts.com`.

| Domain | HTTP | Catalog | Klaviyo | Public email |
| --- | --- | --- | --- | --- |
| `glossier.com` | 200 | 117 products | detected | present |
| `vervecoffee.com` | 200 | 179 products | detected | present |
| `fellowproducts.com` | 200 | 250 products | detected | present |

### Keyword discovery

Input: keyword `specialty coffee`, country US, platform Shopify.

- Candidates checked: 28
- Filtered out: 25
- Returned: 3 active US stores with catalog data

| Domain | Products |
| --- | --- |
| `sunblisscafe.com` | 19 |
| `madebyfressko.com` | 323 |
| `blackriflecoffee.com` | 317 |

Discovery filters strictly on country and platform, so a run can return fewer rows than `maxResults`.

### Lever jobs

Input: `lever:palantir`, `lever:zoox`, `maxJobsPerCompany: 5`.

- Returned: 10 jobs (5 per company)
- Live ATS test run cost: `$0.001` in `24s`

`creators.n8n.io` Template #26174 is under review.

## What this page does not claim

No PDF or website-crawler timings, no B2B enrichment sample output, and no paid-plan invoices are recorded here. Use the unit prices and the `$0.25` cap to estimate a run before you raise the limit.
