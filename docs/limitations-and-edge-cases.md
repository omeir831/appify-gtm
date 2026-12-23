# Limitations and edge cases

These constraints come from the Actor behavior verified on 23 Dec 2026 and from the n8n workflow notes. Plan for them in filters, sheet formulas, and retry logic.

## Shopify catalog count and hostnames

Shopify `/products.json` returns at most 250 products per page. A stored `productCount` of `250` can mean 250 or more.

Bare domains and `www` redirects both matter. `allbirds.com` and `www.allbirds.com` are not interchangeable until the live check follows the redirect and records the canonical host.

**Workaround.** Treat `productCount: 250` as a lower bound. Normalize each input to a single hostname form before `enrich_domains`. Re-run a domain if the first check landed on a redirect target you did not intend.

## Discovery returns fewer rows than requested

Discovery mode filters strictly on country and platform. The 23 Dec 2026 run for `specialty coffee`, US, Shopify checked 28 candidates, filtered out 25, and returned 3 active US stores.

**Workaround.** Do not size a campaign on `maxResults` alone. When you already have domains, use `mode: enrich_domains` instead of discovery.

## Public contacts only

The store and B2B Actors collect contacts that the site publishes. Not every store or company publishes an email or phone. Empty contact cells are expected.

**Workaround.** Leave `requireEmail` and `requireContact` off unless dropping rows without contacts is acceptable. The B2B n8n workflow keeps a company when it has a best email **or** an MX record, then routes incomplete rows to the Review tab.

## Jobs recency window

`postedWithinDays` keeps a role if it was **posted or updated** inside the window. A role posted earlier can still appear after an update.

The hiring-monitor workflow adds a second filter: `Keep roles posted recently` keeps rows whose `postedAt` falls inside `postedWithinDays`. That filter does not look at `updatedAt`.

**Workaround.** Compare `postedAt` and `updatedAt` when you need strictly newly posted roles. If you need recently updated roles as well, rely on the Actor window and inspect both timestamps in the sheet.

## PDF text layer only

The PDF Actor reads digital text layers. It does not run OCR. Image-only or scanned PDFs are detected and skipped. Skipped PDFs are not charged.

**Workaround.** Confirm the file has selectable text. OCR the PDF first if it is a scan, then pass the digital output to `pdfUrls` or `base64Pdfs`.

## Website crawler has no JavaScript rendering

The crawler uses plain HTTP. Content that appears only after client-side JavaScript runs is not collected. The Actor checks `llms.txt` and `robots.txt` AI-bot rules when `checkAiReadiness` is on.

**Workaround.** Point `startUrls` at server-rendered pages, documentation, blogs, and marketing sites. Do not expect a single-page app shell to yield the hydrated article text.

## Sync request duration

The n8n HTTP nodes use a 300000 ms timeout. The error notes map HTTP 408 to a run that exceeded the sync limit and may still be running on Apify.

**Workaround.** Send a shorter domain or board list per execution. Keep `maxTotalChargeUsd=0.25` until the list size is known.

## n8n duplicate history

`Skip domains saved in earlier runs` and `Skip jobs reported in earlier runs` store keys on the workflow instance. Duplicating or re-importing the workflow starts that history again. The first run after import can append rows you already saved.

**Workaround.** After a re-import, clear or archive the destination tab, or accept a one-time duplicate pass and dedupe in Sheets.

## Token handling

The workflows expect Header Auth with Name `Authorization` and Value `Bearer <YOUR_APIFY_TOKEN>`. A token in the URL or in a plain node field is the failure mode the Overview notes warn against.

**Workaround.** Keep the token in the credential store. See [SECURITY.md](../SECURITY.md).
