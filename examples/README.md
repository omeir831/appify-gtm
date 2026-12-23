# Examples

These scripts call Apify's `run-sync-get-dataset-items` endpoint. Each request sets `maxTotalChargeUsd=0.25` and sends the token as `Authorization: Bearer <YOUR_APIFY_TOKEN>`.

```bash
export APIFY_TOKEN="<YOUR_APIFY_TOKEN>"
```

| Target | Actor | Sample input |
| --- | --- | --- |
| `stores` | Shopify & WooCommerce Store Leads Scraper | `allbirds.com`, `brooklinen.com`, `gymshark.com` |
| `discover` | same Actor, `mode: discover` | keyword `specialty coffee`, country US, platform Shopify |
| `b2b` | B2B Website Email Finder & Tech Stack Enricher | `allbirds.com`, `brooklinen.com`, `gymshark.com` |
| `jobs` | Greenhouse, Lever & Ashby ATS Jobs Scraper | `lever:palantir`, `lever:zoox`, `maxJobsPerCompany: 5` |
| `pdf` | PDF to Markdown, Text & RAG Chunks Extractor | `PDF_URL` (required) |
| `web` | Website to Markdown, RAG & AI-Readiness Crawler | `https://daftipul-actors.pages.dev/`, one page |
| `all` | every target above | skips `pdf` unless `PDF_URL` is set |

The PDF Actor reads digital text layers only. Image-only PDFs are skipped at no charge.

## curl

Requires `curl` with `--fail-with-body`. The `pdf` target also uses `python3` to encode `PDF_URL` as JSON.

```bash
chmod +x examples/curl-quickstart.sh
./examples/curl-quickstart.sh stores
./examples/curl-quickstart.sh jobs
PDF_URL="<PUBLIC_PDF_URL>" ./examples/curl-quickstart.sh pdf
```

Set `PDF_URL` to a public PDF that has a digital text layer before running `pdf`.

## Python

Standard library only (`urllib`, `json`, `argparse`).

```bash
python3 examples/python_quickstart.py discover
python3 examples/python_quickstart.py b2b
PDF_URL="<PUBLIC_PDF_URL>" python3 examples/python_quickstart.py pdf
```

## Node.js

Node.js 18 or newer. Native `fetch`. No `package.json` and no npm install.

```bash
node examples/node_quickstart.mjs web
node examples/node_quickstart.mjs all
```

## MCP

[mcp-config.json](mcp-config.json) points at:

```
https://mcp.apify.com/?tools=daftipul_studio/shopify-woocommerce-store-leads-live,daftipul_studio/b2b-website-contact-tech-enricher,daftipul_studio/multi-ats-career-jobs-hiring-intent,daftipul_studio/pdf-to-markdown-rag-extractor,daftipul_studio/fast-website-markdown-rag-crawler
```

The endpoint requires Apify OAuth or `Authorization: Bearer <YOUR_APIFY_TOKEN>`. Runs started through MCP are billed like any other Actor run.

### Claude Desktop

In the Claude Desktop MCP config, use a remote server entry. If the client supports custom headers:

```json
{
  "mcpServers": {
    "apify-gtm-and-rag": {
      "url": "https://mcp.apify.com/?tools=daftipul_studio/shopify-woocommerce-store-leads-live,daftipul_studio/b2b-website-contact-tech-enricher,daftipul_studio/multi-ats-career-jobs-hiring-intent,daftipul_studio/pdf-to-markdown-rag-extractor,daftipul_studio/fast-website-markdown-rag-crawler",
      "headers": {
        "Authorization": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

If the client uses OAuth instead, omit `headers` and sign in with Apify when prompted.

### Cursor

Add the same server to Cursor MCP settings (`mcp.json`):

```json
{
  "mcpServers": {
    "apify-gtm-and-rag": {
      "url": "https://mcp.apify.com/?tools=daftipul_studio/shopify-woocommerce-store-leads-live,daftipul_studio/b2b-website-contact-tech-enricher,daftipul_studio/multi-ats-career-jobs-hiring-intent,daftipul_studio/pdf-to-markdown-rag-extractor,daftipul_studio/fast-website-markdown-rag-crawler",
      "headers": {
        "Authorization": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

### VS Code

VS Code MCP config uses a `servers` object:

```json
{
  "servers": {
    "apify-gtm-and-rag": {
      "type": "http",
      "url": "https://mcp.apify.com/?tools=daftipul_studio/shopify-woocommerce-store-leads-live,daftipul_studio/b2b-website-contact-tech-enricher,daftipul_studio/multi-ats-career-jobs-hiring-intent,daftipul_studio/pdf-to-markdown-rag-extractor,daftipul_studio/fast-website-markdown-rag-crawler",
      "headers": {
        "Authorization": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

Never commit a filled-in token. Keep real values in the client config on your machine, not in this repository.
