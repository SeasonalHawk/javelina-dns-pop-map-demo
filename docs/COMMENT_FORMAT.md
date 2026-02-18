# Comment Formatting Standard

Use explicit, tagged comments for non-obvious logic.

## Required line-comment format

Use one of these prefixes followed by a colon:

- `WHY:` reason for the implementation choice
- `NOTE:` important context for maintainers
- `TODO:` future work with owner or condition
- `RISK:` tradeoff, limitation, or failure mode
- `ASSUMPTION:` invariant the code relies on
- `CONTEXT:` domain/business detail needed to understand logic

## Pre-commit enforcement scope

The commit hook enforces this rule on staged source files:

- `//` comments in: `.js`, `.jsx`, `.ts`, `.tsx`, `.java`, `.c`, `.cc`, `.cpp`, `.cxx`, `.h`, `.hpp`, `.go`, `.rs`, `.swift`, `.kt`, `.kts`, `.cs`, `.php`
- `#` comments in: `.py`, `.rb`

Config files, docs, and shell scripts are not comment-tag checked by the hook.

Examples:

- `// WHY: token is refreshed 60s early to avoid race conditions`
- `# NOTE: this path is used by nightly batch jobs`
- `// RISK: retries can duplicate side effects if idempotency key is missing`

Avoid comments that restate obvious code behavior.
