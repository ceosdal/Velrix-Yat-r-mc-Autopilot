# Velrix Investor Autopilot

Automated investor discovery, qualification, personalized outreach, and follow-up system for early-stage fundraising.

## What this repo does

- Builds an investor pipeline from target lists, databases, and manual imports
- Scores investors by thesis fit, stage fit, geography, check size, and traction fit
- Generates highly personalized outreach drafts
- Schedules follow-up sequences with controlled pacing
- Tracks replies, meetings, deck sends, and next actions
- Keeps fundraising organized in one operating system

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

## First implementation target

A TypeScript service that can:

1. Read a CSV or JSON investor list
2. Score every investor
3. Produce a customized email draft per investor
4. Create a follow-up plan
5. Store outcomes in a structured local database

## Notes

This repository is designed for legitimate fundraising outreach. Any production sending layer should respect unsubscribe handling, rate limits, and the applicable email and privacy rules for the target geography.
