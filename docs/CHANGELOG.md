# Changelog

Record commit-level highlights that matter to collaborators and reviewers.

### 2026-02-17 - <pending> - Bootstrap repository and dev lifecycle

- What changed: Initialized Git standards, added governance docs, added README, and added service lifecycle scripts.
- Why it changed: Make the project immediately ready for GitHub upload and repeatable local startup/shutdown.
- Impact: Contributors now have a consistent workflow and required repo support files.
- Files touched: `.githooks/*`, `.github/*`, `docs/*`, `README.md`, `.gitignore`, `package.json`, `scripts/*`

### 2026-02-17 - <pending> - Add automated GitHub repo create/push command

- What changed: Added `scripts/repo-create-and-push.sh`, wired `npm run repo:create`, and documented usage.
- Why it changed: Enable one command to create a new GitHub repo and push local project state.
- Impact: Faster repo setup with fewer manual git/remote steps.
- Files touched: `scripts/repo-create-and-push.sh`, `package.json`, `README.md`, `docs/PROJECT_NOTES.md`

## Entry Template

### YYYY-MM-DD - <commit short sha> - <change summary>

- What changed:
- Why it changed:
- Impact:
- Files touched:
