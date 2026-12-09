# SB Engineering Standard — CyberTrace-app

Follow [.specify/memory/constitution.md](.specify/memory/constitution.md) and README. Specify outcomes, scope, acceptance criteria and risks; plan, divide tasks, implement narrowly and verify evidence for substantial changes. For small fixes use equivalent concise PR documentation. Never bypass checks.

- This is the installable web experience (PWA), not a native store application. Parent site CyberTrace mounts this Git submodule at public/experience and serves /experience/.
- Preserve public paths, manifest identity, service-worker scope and update compatibility, offline behavior, user preferences, accessibility, Arabic RTL and established visual identity. Never cache private authenticated data, tokens or secrets in offline assets.
- Test the candidate inside a local/preview copy of the parent website, including installation, offline/online transition, reload, update, seasonal assets, mobile navigation and applicable parent CI. Do not claim browser or device tests without evidence.
- Update the parent submodule pointer only through a separate reviewed parent PR after validating the exact child commit; never claim a child merge is a live website release. Preserve rollback via the previous tested pointer.

[Spec Kit adoption](docs/engineering/spec-kit.md) is a foundation, not an installed CLI.
