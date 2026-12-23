# Security

## Secrets

Never commit:

- Apify API tokens
- `Authorization` header values that contain a real token
- Google Sheets, Slack, or n8n credentials
- `.env` files

Use `Bearer <YOUR_APIFY_TOKEN>` in documentation and `process.env.APIFY_TOKEN` or `os.environ["APIFY_TOKEN"]` in code. The n8n workflows expect a Header Auth credential, not a token pasted into a node field or request URL.

If a token is committed, revoke it in Apify Console and replace it. Removing the string from the latest commit is not enough if the value is already in git history.

## Reporting a vulnerability

Open a private report with the repository owner if the issue is a leaked secret, an auth bypass, or another vulnerability. Include:

- Affected file or workflow
- Steps to reproduce
- Whether a credential was exposed

Do not paste live tokens into the report. Use a placeholder and say that a credential was involved.

For Actor bugs that are not security issues, use the bug report template.

## Scope

This repository contains client examples and n8n workflow JSON. Actor runtime, billing, and Apify platform security are handled on Apify. Report platform issues to Apify. Report problems in these examples, workflows, or docs to the repository maintainer.
