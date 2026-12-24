# Compliance and protection rules

## Outreach rules

- Only use public and lawfully accessible sources.
- Respect website terms, robots restrictions, rate limits, and access controls.
- Never send to recipients that have opted out or where sending would be unlawful.
- Every campaign must support a plain, low-friction unsubscribe path.
- Every message must be truthful, identifiable, and not misleading.
- Keep a sending audit trail for source, timestamp, subject, body hash, and opt-out state.

## Legal notes for email outreach

For US commercial email, CAN-SPAM requires an opt-out mechanism and related sender/disclosure rules. It does not require prior consent in the general case, but recipients must be able to opt out and that choice must be honored promptly.

For EU/EEA-style processing, the data controller must identify a lawful basis before processing personal data. Marketing may rely on legitimate interest only when the balancing test is satisfied; consent must be freely given, informed, specific, and withdrawable.

## Idea protection rules

The product strategy, scoring logic, prompt logic, and pipeline architecture should be treated as confidential business information.

Use trade-secret style controls:

- keep internal docs private
- limit access by role
- avoid exposing core logic in public repos
- log who can see what
- separate public marketing materials from internal methods

Trade secrets do not require registration, but they do require reasonable steps to stay confidential.

## Safe automation policy

This repository may automate discovery, ranking, draft creation, follow-up scheduling, and tracking.
It must not automate harassment, deception, or bulk spam.
If a source, jurisdiction, or recipient status is unclear, the system must pause and queue the record for review instead of sending.
