# Project Notes

Use this log to keep clean, chronological engineering notes.

## Entry Template

### YYYY-MM-DD - Change Title

- Scope:
- Decision:
- Why:
- Risks:
- Follow-up:

### 2026-02-17 - Bootstrap repository standards and service lifecycle

- Scope: Initialize Git, add governance docs, README, hooks, and npm lifecycle scripts
- Decision: Use proj-prep bootstrap in non-destructive mode and standardize local startup on port 3010
- Why: Provides immediate repo readiness for GitHub push with repeatable local workflows
- Risks: Pre-commit/push hooks require gitleaks installed locally
- Follow-up: Add remote URL and create first commit

### 2026-02-17 - Add one-command GitHub repo create/push workflow

- Scope: New repo automation script plus npm command and README usage
- Decision: Implement scripts/repo-create-and-push.sh with gh and token-based API fallback
- Why: Allows creating and pushing a brand-new GitHub repo directly from project root
- Risks: Token mode requires GITHUB_TOKEN and network access to GitHub API
- Follow-up: Optionally install gh for simpler auth UX
