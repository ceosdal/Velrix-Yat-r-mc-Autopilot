# Velrix Investor Autopilot

Automated investor discovery, qualification, personalized outreach, and follow-up system for early-stage fundraising.

## What this repo does

- Builds an investor pipeline from target lists, databases, and manual imports
- Scores investors by thesis fit, stage fit, geography, check size, and traction fit
- Generates personalized outreach drafts and follow-up sequences
- Stores campaign state in a local JSON file for transparency and reproducibility
- Produces campaign metrics for review before sending or advancing the sequence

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
- `sequence-engine` — manage outreach and follow-ups
- `deck-tracker` — track which version of the deck was sent
- `pipeline` — manage status from prospecting to meeting
- `reporting` — monitor reply rates, meetings, and conversion

## Current workflow

1. Read a CSV, JSON, or JSONL investor list
2. Score every investor and rank the list
3. Generate a tailored email draft per investor
4. Write the current campaign state to `.velrix/state.json`
5. Review metrics and drafts before connecting any live send provider

## Commands

```bash
npm run plan -- data/investors.example.json
npm run drafts -- data/investors.example.json
npm run run -- data/investors.example.json
```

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
