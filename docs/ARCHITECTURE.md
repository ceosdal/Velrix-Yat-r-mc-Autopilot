# Architecture Overview

## Goal

Velrix Investor Autopilot is an investor targeting and outreach system for early-stage fundraising.

## Core flow

1. Import investor data from CSV, JSON, databases, or manual research.
2. Normalize the records into a single investor profile model.
3. Score each investor against the fundraising thesis.
4. Generate personalized outbound copy and follow-up copy.
5. Queue the sequence in a sending provider.
6. Track outcomes and update the pipeline automatically.

## Main components

### 1. Intake
- CSV import
- JSON import
- Manual additions
- Enrichment hooks

### 2. Fit scoring
- Thesis match
- Stage match
- Geography match
- Check-size match
- Warm-intro potential

### 3. Personalization
- Thesis-aware opening lines
- Portfolio-aware messages
- Founder-context snippets
- Follow-up variation

### 4. Sequence engine
- Initial email
- First follow-up
- Second follow-up
- Stop conditions after reply or unsubscribe

### 5. Tracking
- Sent
- Opened
- Replied
- Meeting requested
- Deck sent
- Closed / passed

## Implementation note

The first version should stay provider-agnostic. Mail sending, data enrichment, and CRM syncing should be abstracted behind adapters so the product can switch providers without rewriting the core logic.
