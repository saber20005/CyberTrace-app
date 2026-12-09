# CyberTrace-app Constitution

## Core principles
1. Specification before substantial implementation: clear scope, acceptance criteria, risks and non-goals.
2. Security and privacy by design: least privilege and safe handling of browser state and offline data.
3. Compatibility and accessibility: preserve existing public routes, preferences and mobile/RTL experience.
4. Evidence-driven quality: record exact child and parent SHA, CI and actual browser/device results.
5. Controlled delivery: reviewed scoped branches, verified submodule integration, explicit production evidence and rollback.

## Project constraints
- This is the installable web experience (PWA), not a native store application. Parent site CyberTrace mounts this Git submodule at public/experience and serves /experience/.
- Preserve public paths, manifest identity, service-worker scope and update compatibility, offline behavior, user preferences, accessibility, Arabic RTL and established visual identity. Never cache private authenticated data, tokens or secrets in offline assets.
- Test the candidate inside a local/preview copy of the parent website, including installation, offline/online transition, reload, update, seasonal assets, mobile navigation and applicable parent CI. Do not claim browser or device tests without evidence.
- Update the parent submodule pointer only through a separate reviewed parent PR after validating the exact child commit; never claim a child merge is a live website release. Preserve rollback via the previous tested pointer.

## Governance
Supplements existing parent repository policies. Amendments require rationale and ordinary review. Missing checks remain blockers. Version 1.0.0; proposed 2026-12-09.
