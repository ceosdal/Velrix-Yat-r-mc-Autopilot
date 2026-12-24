# Velrix Investor Autopilot

Automated investor discovery, qualification, personalized outreach, and follow-up system for early-stage fundraising.

## What this repo does

- Discovers investor candidates from public, lawfully accessible sources
- Scores investors by thesis fit, stage fit, geography, check size, and traction fit
- Generates personalized outreach drafts and follow-up sequences
- Stores campaign state in a local JSON file for transparency and reproducibility
- Persists campaign audits in a local database file
- Produces campaign metrics for review before sending or advancing the sequence
- Keeps compliance guardrails around opt-out, jurisdiction, and public-source rules
- Supports Google OAuth and Gmail API draft/send flows when configured
- Auto-sends only to allowlisted recipients, with a configurable daily cap

## Product principles

- Personalization first
- Deliverability-safe sending
- Clear audit trail
- Stage-based automation
- Human-readable logs and decisions
- Easy to extend with new data sources and mail providers

## Planned modules

- `lead-intake` — import and normalize investor data
- `fit-scoring` — rank investors by relevance
- `personalization` — generate tailored messaging
- `discovery-runner` — search public sources for new investor candidates
- `sequence-engine` — manage outreach and follow-ups
- `deck-tracker` — track which version of the deck was sent
- `pipeline` — manage status from prospecting to meeting
- `reporting` — monitor reply rates, meetings, and conversion
- `google/auth` — Google OAuth token exchange and refresh
- `google/gmail` — Gmail draft and send API helpers
- `db` — local campaign database and audit log

## Current workflow

1. Run discovery against public sources
2. Score every investor and rank the list
3. Generate a tailored email draft per investor
4. Write the current campaign state to `.velrix/state.json`
5. Write audits to `.velrix/db.json`
6. Auto-send only when all of these are true:
   - `VELRIX_ALLOW_SEND=true`
   - the recipient is on your allowlist
   - the score meets the auto-send threshold
   - the daily cap has not been reached
7. Otherwise create a Gmail draft instead of sending

## Commands

```bash
npm run discover
npm run plan
npm run drafts
npm run run
npm run gmail-auth-url
npm run gmail-exchange -- <authorization_code>
npm run check
```

The default investor file is `data/investors.sample.json`. You can also override it with `INVESTOR_DATA_PATH`.

## Discovery env vars

- `VELRIX_THESIS` — comma-separated thesis keywords
- `VELRIX_STAGE` — comma-separated stage filters
- `VELRIX_GEO` — comma-separated geography filters
- `VELRIX_CHECK` — comma-separated check-size filters
- `VELRIX_KEYWORDS` — extra search keywords
- `VELRIX_FOUNDER_NAME` — founder name used in drafts

## Google / Gmail env vars

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI`
- `GOOGLE_REFRESH_TOKEN`
- `GOOGLE_ACCESS_TOKEN`
- `GOOGLE_USER_ID` (use `me` for the signed-in account)
- `VELRIX_ALLOW_SEND=true` enables live Gmail sending, but only for allowlisted recipients
- `VELRIX_ALLOWLIST_PATH=data/send-allowlist.sample.json`
- `VELRIX_MAX_AUTO_SENDS_PER_DAY=20`

## Safe send allowlist format

`data/send-allowlist.sample.json` shows the expected structure:

```json
{
  "emails": [],
  "domains": [],
  "sources": []
}
```

Add real emails, domains, or source labels to your own allowlist file, then point `VELRIX_ALLOWLIST_PATH` at it.

## Input format

Each investor record can include:

- `name`
- `firm`
- `contactName`
- `email`
- `linkedin`
- `website`
- `thesisTags`
- `stage`
- `geography`
- `checkSize`
- `source`
- `notes`

## Notes

This repository is designed for legitimate fundraising outreach. Any production sending layer should respect unsubscribe handling, rate limits, and the applicable email and privacy rules for the target geography.
