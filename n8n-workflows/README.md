# n8n workflows

These three files were fetched from the live showcase on 23 Dec 2026. They use built-in n8n nodes only. They contain no tokens or credentials. Each Apify request URL includes `maxTotalChargeUsd=0.25`. A failed Apify call is turned into a readable error and the execution stops.

Import-validated on n8n 2.50.18. The ATS workflow was tested against live Apify output (10 Lever jobs). Slack and Sheets sinks for that workflow were offline-checked. The store and B2B workflows still list end-to-end tests as pending in their Overview notes.

| File | Nodes | Actor |
| --- | --- | --- |
| [shopify-store-enrichment-to-sheets.json](shopify-store-enrichment-to-sheets.json) | 17 | `daftipul_studio/shopify-woocommerce-store-leads-live` |
| [b2b-domain-enricher-to-sheets.json](b2b-domain-enricher-to-sheets.json) | 24 | `daftipul_studio/b2b-website-contact-tech-enricher` |
| [multi-ats-hiring-monitor-to-slack-or-sheets.json](multi-ats-hiring-monitor-to-slack-or-sheets.json) | 19 | `daftipul_studio/multi-ats-career-jobs-hiring-intent` |

## Shared setup

1. In n8n: **Import from file**.
2. Create a credential of type **Header Auth**:
   - Name: `Authorization`
   - Value: `Bearer <YOUR_APIFY_TOKEN>`
3. Open the Actor HTTP node and select that credential. The nodes are named `Run store enrichment Actor`, `Run B2B enricher Actor`, and `Run jobs Actor`.
4. Connect Google Sheets on every Sheets node. Replace `<YOUR_GOOGLE_SHEET_ID>` and the tab placeholders.
5. Create the header row before the first run. Sheets nodes use auto-map from the flattened field names.
6. Run manually once.

Weekly schedule triggers are included. Duplicate detection across runs uses n8n's "items seen in previous executions" store for that workflow instance. Duplicating or re-importing the workflow starts that history again.

Never paste the Apify token into a node field or the request URL.

## Shopify store enrichment to Google Sheets

**What it does.** Starts manually or weekly. Reads sample domains from `Store domains to check` (`allbirds.com`, `gymshark.com`, `brooklinen.com`). Calls the store leads Actor in `enrich_domains` mode with `includeStatus: active_only`. Keeps rows whose live `status` is `active`. Deduplicates domains in the current run and against earlier runs. Flattens list fields. Appends one row per new store.

**HTTP body fields used by the workflow:** `mode`, `domains`, `platforms`, `includeStatus`, `requireEmail`, `enableEnrichment`, `enableContactExtraction`, `maxResults`, and `maxConcurrency`.

**Google Sheets.** One tab. Placeholder document ID `<YOUR_GOOGLE_SHEET_ID>`, tab `<YOUR_TAB_NAME>`.

Header row:

```
domain, storeName, platform, status, country, productCount, medianPrice, currency, apps, email, phone, instagram, checkedAt
```

Set `requireEmail` to `true` in the HTTP node if you want to skip stores without a public email. Contact cells can still be empty: some stores publish no email or phone. `productCount: 250` can mean 250 or more.

## B2B domain enricher to Google Sheets

**What it does.** Reads sample domains from `Company domains to enrich` (`zapier.com`, `stripe.com`, `linear.app`, `posthog.com`). Calls the B2B enricher with `maxPagesPerDomain: 3`, `includeDnsCheck: true`, `includeTechStack: true`, `requireContact: false`. Keeps companies that have a best email **or** an MX record. Deduplicates within and across runs. Scores each remaining company from 0 to 100. Routes priority leads and the rest to separate tabs, and writes one digest row per run.

**Priority rule.** A lead goes to Priority only when it has a best email, `hasMx === true`, and a score of 60 or more. Every other scored company goes to Review with `reviewReason`.

**Score weights in `Score leads for routing`:** best email 35, sales/exec/general email role 10, phone 10, LinkedIn 10, MX 15, SPF 5, DMARC 5, CRM/ads/ATS tech 10. The score is capped at 100.

**Google Sheets.** Three tabs on the same spreadsheet ID `<YOUR_GOOGLE_SHEET_ID>`:

| Node | Tab placeholder | Role |
| --- | --- | --- |
| `Append priority leads to Google Sheets` | `<YOUR_TAB_NAME>` | Priority leads |
| `Append review queue to Google Sheets` | `<YOUR_REVIEW_TAB_NAME>` | Review queue |
| `Append run digest to Google Sheets` | `<YOUR_DIGEST_TAB_NAME>` | One summary row per run |

The Overview note names the tabs `Priority`, `Review`, and `Digest`. Create those names, or change the placeholders to match your sheet.

Lead headers (`Priority`):

```
domain, companyName, leadScore, leadTier, scoreReasons, bestEmail, bestEmailRole, emails, phones, linkedinUrl, hasMx, emailProvider, hasSpf, hasDmarc, dmarcPolicy, emailDeliverabilityScore, technologies, crmAndMarketing, atsPlatform, country, enrichedAt
```

`Review` uses the same headers plus `reviewReason`.

Digest headers:

```
runAt, companiesScored, priorityLeads, reviewQueue, withBestEmail, withAtsPlatform
```

Dead or unreachable domains are not charged. Set `requireContact: true` in the HTTP body to keep only companies with a public contact.

The flatten nodes write `leadTier` as `priority` or `review`. The Priority header list in the Overview note starts with `domain, companyName, ...`; the Code node emits `domain, leadScore, leadTier, ...` first. Auto-map matches on header names, so create the header row with the names above.

## Multi-ATS hiring monitor to Slack or Sheets

**What it does.** Starts manually or weekly. Reads boards and filters from `Boards and filters`:

- `targets`: `greenhouse:stripe`, `ashby:linear`, `lever:palantir`
- `hiringIntentCategories`: `sales_gtm`
- `postedWithinDays`: `30`
- `maxJobsPerCompany`: `25`

Calls the jobs Actor with `remoteOnly: false` and `includeFullDescription: false`. The Actor's `postedWithinDays` keeps a role if it was posted **or** updated in the window. The node `Keep roles posted recently` then keeps roles whose `postedAt` is inside that same window. `Build stable job key` sets `jobKey` to `atsProvider:boardSlug:jobId` (or `jobUrl` if `jobId` is missing). Roles already reported by this workflow instance are skipped. New roles are appended to Google Sheets. Slack receives one message per company: count of new roles and up to five titles.

**Google Sheets.** Placeholder document ID `<YOUR_GOOGLE_SHEET_ID>`, tab `<YOUR_TAB_NAME>`.

Header row:

```
companyName, atsProvider, title, department, location, workplaceType, seniority, hiringIntentCategory, postedAt, updatedAt, jobUrl, jobKey
```

**Slack.** Connect a Slack credential on `Post company summary to Slack`. Replace `<YOUR_SLACK_CHANNEL_ID>` with the channel ID. The message text is the `message` field built by `Summarize new jobs per company`.

The first run reports every matching role. Later runs report only roles not seen before. Compare `postedAt` and `updatedAt` if you need a different recency rule than the filter node applies.

## Cost cap

Each Actor URL already contains `maxTotalChargeUsd=0.25`. Raise that query parameter only after you know the expected event count for your list. Free-plan unit prices are listed in [docs/pricing-and-benchmarks.md](../docs/pricing-and-benchmarks.md).
