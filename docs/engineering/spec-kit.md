# Spec Kit adoption — CyberTrace-app

Status: foundation only. No official CLI, Codex skills or application changes installed by this PR.

Pinned upstream release: https://github.com/github/spec-kit/releases/tag/v1.4.9
Existing project guide: https://github.com/github/spec-kit/blob/v1.4.9/docs/how-to/existing-projects.md

In a separate clean local branch with supported Python/uv and Codex CLI, review the pinned release, install specify-cli, check specify init --help and initialize using the documented Codex integration. Inspect generated files, preserve project constraints, and avoid publishing engineering files as web assets. Do not update the parent submodule pointer as part of bootstrap. Review parent build packaging before introducing additional files served by the site.

Workflow: Constitution → Specify → Clarify → Plan → Tasks → Analyze → Implement → Verify. Record exact revision and parent integration evidence. [Pilot specification](../../specs/001-engineering-standard/spec.md).
