Title: Explore sandboxing concepts for Sail extensions

## Summary

Ask **@SeeWhatsOn** to explore sandboxing concepts for Sail extensions and propose options for how hosts should isolate untrusted (or partially trusted) extension code.

## Context

Sail loads extensions at runtime (`sail.extension.json` → activate / UI contributions). Today hosts mount extension UI and call into extension exports with relatively little isolation. As the extension surface grows (`sail.ui.config`, `sail.ui.hidden`, `sail.ui.app.bar`, capability exports, storage, platform bus/session/catalog), we need a clearer trust and sandboxing model.

## Ask

Explore and propose approaches covering at least:

1. **Threat model** — what an extension could do today (DOM access, `fetch`, platform exports, storage, messaging) vs what hosts should allow
2. **Isolation options** — e.g. iframes / opaque origins, web workers, ShadowRealm / Compartments, CSP, capability-based exports, signed packages, permission manifests (Chrome / VS Code analogies welcome)
3. **UI contributions** — how sandboxed UI would still mount into host slots without full host DOM privileges
4. **Activation / exports** — how `activate` and capability exports could run with least privilege
5. **Phased proposals** — near-term practical steps vs longer-term architecture

## Starting points in this repo

- Extension model: `packages/sail-extension/` (`sail.extension.schema.json`, registry, UI types)
- Host loading: `packages/sail-extension-server`, finance/one extension hosts
- Example extensions: `extensions/*`

## Suggested deliverable

A short write-up (issue comment or linked doc) with a threat sketch, comparison of sandbox options, and 2–3 concrete proposals ranked by effort / security payoff.
