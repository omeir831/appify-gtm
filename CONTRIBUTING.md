# Contributing

This repository holds examples, n8n workflows, and notes for five Apify Actors maintained by `daftipul_studio`.

## Before you open a change

1. Do not commit Apify tokens, Google credentials, Slack tokens, or `.env` files.
2. Keep internal links relative so a repository rename does not break them.
3. Use only verified Actor IDs, prices, and run results. Do not add estimated benchmarks.
4. Leave placeholders such as `<YOUR_APIFY_TOKEN>` in docs and workflow JSON.

## Local checks

From the repository root:

```bash
python3 -m json.tool n8n-workflows/shopify-store-enrichment-to-sheets.json >/dev/null
python3 -m json.tool n8n-workflows/b2b-domain-enricher-to-sheets.json >/dev/null
python3 -m json.tool n8n-workflows/multi-ats-hiring-monitor-to-slack-or-sheets.json >/dev/null
python3 -m json.tool examples/mcp-config.json >/dev/null
python3 -m py_compile examples/python_quickstart.py
bash -n examples/curl-quickstart.sh
node --check examples/node_quickstart.mjs
```

CI runs the same checks on push and pull request, plus a scan for hardcoded Apify API tokens.

## Workflow JSON

The files in `n8n-workflows/` are the importable templates. If you edit a workflow:

- Keep Header Auth as the only place the Apify token is supplied.
- Keep `maxTotalChargeUsd=0.25` on the Actor request URL unless the change is specifically about the cap.
- Update [n8n-workflows/README.md](n8n-workflows/README.md) so header rows and node names still match the JSON.

## Reports

Use the bug and feature templates under `.github/ISSUE_TEMPLATE/`. Security reports go through [SECURITY.md](SECURITY.md).
