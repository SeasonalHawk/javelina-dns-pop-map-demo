#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'USAGE'
Create a GitHub repository and push the current project.

Usage:
  repo-create-and-push.sh --name <repo-name> [options]

Options:
  --name <repo-name>            Repository name (required)
  --owner <owner>               GitHub user/org (optional)
  --visibility <public|private> Visibility (default: public)
  --description <text>          Repo description
  --remote <name>               Git remote name (default: origin)
  --branch <name>               Branch to push (default: main)
  --commit-message <text>       Commit message if local changes exist
  --dry-run                     Print actions without creating/pushing
  -h, --help                    Show this message

Auth modes:
  1) gh CLI: install/login with "gh auth login"
  2) API token: export GITHUB_TOKEN=<token> (repo scope for private repos)
USAGE
}

require_value() {
  local opt="$1"
  local val="${2:-}"
  if [[ -z "$val" || "$val" == --* ]]; then
    echo "Missing value for $opt" >&2
    usage >&2
    exit 1
  fi
}

json_escape() {
  printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g'
}

REPO_NAME=""
OWNER=""
VISIBILITY="public"
DESCRIPTION=""
REMOTE_NAME="origin"
BRANCH="main"
COMMIT_MESSAGE="chore: initial commit"
DRY_RUN=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --name)
      require_value "$1" "${2:-}"
      REPO_NAME="$2"
      shift 2
      ;;
    --owner)
      require_value "$1" "${2:-}"
      OWNER="$2"
      shift 2
      ;;
    --visibility)
      require_value "$1" "${2:-}"
      VISIBILITY="$2"
      shift 2
      ;;
    --description)
      require_value "$1" "${2:-}"
      DESCRIPTION="$2"
      shift 2
      ;;
    --remote)
      require_value "$1" "${2:-}"
      REMOTE_NAME="$2"
      shift 2
      ;;
    --branch)
      require_value "$1" "${2:-}"
      BRANCH="$2"
      shift 2
      ;;
    --commit-message)
      require_value "$1" "${2:-}"
      COMMIT_MESSAGE="$2"
      shift 2
      ;;
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

if [[ -z "$REPO_NAME" ]]; then
  echo "--name is required." >&2
  usage >&2
  exit 1
fi

if [[ "$VISIBILITY" != "public" && "$VISIBILITY" != "private" ]]; then
  echo "--visibility must be 'public' or 'private'." >&2
  exit 1
fi

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Not inside a git repository." >&2
  exit 1
fi

ROOT_DIR="$(git rev-parse --show-toplevel)"
cd "$ROOT_DIR"

# Ensure branch head points where we want.
has_head=0
if git rev-parse --verify HEAD >/dev/null 2>&1; then
  has_head=1
fi

if [[ "$has_head" -eq 1 ]]; then
  current_branch="$(git branch --show-current)"
  if [[ "$current_branch" != "$BRANCH" ]]; then
    if [[ "$DRY_RUN" -eq 1 ]]; then
      echo "[dry-run] Would switch branch to '$BRANCH'."
    else
      git checkout -B "$BRANCH"
    fi
  fi
else
  if [[ "$DRY_RUN" -eq 1 ]]; then
    echo "[dry-run] Would set initial branch to '$BRANCH'."
  else
    git symbolic-ref HEAD "refs/heads/$BRANCH"
  fi
fi

has_commit_to_push=0
if [[ "$DRY_RUN" -eq 1 ]]; then
  if [[ -n "$(git status --porcelain)" ]]; then
    echo "[dry-run] Would stage all changes and commit with message: $COMMIT_MESSAGE"
    has_commit_to_push=1
  elif [[ "$has_head" -eq 1 ]]; then
    has_commit_to_push=1
  fi
else
  git add -A
  if ! git diff --cached --quiet; then
    if ! git config user.name >/dev/null 2>&1 || ! git config user.email >/dev/null 2>&1; then
      echo "Git user.name/user.email is not configured." >&2
      echo "Set them first, then rerun:" >&2
      echo "  git config user.name \"Your Name\"" >&2
      echo "  git config user.email \"you@example.com\"" >&2
      exit 1
    fi
    git commit -m "$COMMIT_MESSAGE"
  fi
  if git rev-parse --verify HEAD >/dev/null 2>&1; then
    has_commit_to_push=1
  fi
fi

if [[ "$has_commit_to_push" -eq 0 ]]; then
  echo "No commits exist to push. Add files and rerun." >&2
  exit 1
fi

if [[ -z "$OWNER" ]]; then
  if command -v gh >/dev/null 2>&1; then
    OWNER="$(gh api user --jq .login 2>/dev/null || true)"
  fi
fi

full_repo="$REPO_NAME"
if [[ -n "$OWNER" ]]; then
  full_repo="$OWNER/$REPO_NAME"
fi

repo_created_or_exists=0
if git remote get-url "$REMOTE_NAME" >/dev/null 2>&1; then
  echo "Remote '$REMOTE_NAME' already exists: $(git remote get-url "$REMOTE_NAME")"
  repo_created_or_exists=1
fi

create_with_gh() {
  local target="$1"
  local visibility_flag="--public"
  if [[ "$VISIBILITY" == "private" ]]; then
    visibility_flag="--private"
  fi

  local cmd=(gh repo create "$target" "$visibility_flag" --source . --remote "$REMOTE_NAME")
  if [[ -n "$DESCRIPTION" ]]; then
    cmd+=(--description "$DESCRIPTION")
  fi

  if [[ "$DRY_RUN" -eq 1 ]]; then
    echo "[dry-run] Would run: ${cmd[*]}"
    return 0
  fi

  "${cmd[@]}"
}

create_with_api() {
  local owner="$1"
  local private_json="false"
  if [[ "$VISIBILITY" == "private" ]]; then
    private_json="true"
  fi

  if [[ -z "${GITHUB_TOKEN:-}" && "$DRY_RUN" -ne 1 ]]; then
    echo "GITHUB_TOKEN is required when gh is not available." >&2
    exit 1
  fi

  if [[ -z "$owner" ]]; then
    if [[ "$DRY_RUN" -eq 1 ]]; then
      owner="example-owner"
    else
      owner="$(curl -sS -H "Authorization: Bearer $GITHUB_TOKEN" -H "Accept: application/vnd.github+json" https://api.github.com/user | sed -n 's/.*"login":[[:space:]]*"\([^"]*\)".*/\1/p' | head -n1)"
      if [[ -z "$owner" ]]; then
        echo "Failed to resolve GitHub owner from token; pass --owner explicitly." >&2
        exit 1
      fi
    fi
  fi

  local payload
  local escaped_repo_name
  escaped_repo_name="$(json_escape "$REPO_NAME")"
  payload="{\"name\":\"$escaped_repo_name\",\"private\":$private_json"
  if [[ -n "$DESCRIPTION" ]]; then
    local escaped_description
    escaped_description="$(json_escape "$DESCRIPTION")"
    payload="$payload,\"description\":\"$escaped_description\""
  fi
  payload="$payload}"

  if [[ "$DRY_RUN" -eq 1 ]]; then
    echo "[dry-run] Would call GitHub API to create repo '$owner/$REPO_NAME'."
  else
    create_status="$(curl -sS -o /tmp/repo_create_response.json -w "%{http_code}" \
      -H "Authorization: Bearer $GITHUB_TOKEN" \
      -H "Accept: application/vnd.github+json" \
      -H "X-GitHub-Api-Version: 2022-11-28" \
      -d "$payload" \
      https://api.github.com/user/repos)"

    if [[ "$create_status" != "201" && "$create_status" != "422" ]]; then
      echo "GitHub API repo creation failed (HTTP $create_status)." >&2
      sed -n '1,120p' /tmp/repo_create_response.json >&2 || true
      exit 1
    fi
  fi

  remote_url="https://github.com/$owner/$REPO_NAME.git"
  if git remote get-url "$REMOTE_NAME" >/dev/null 2>&1; then
    if [[ "$DRY_RUN" -eq 1 ]]; then
      echo "[dry-run] Would update remote '$REMOTE_NAME' to $remote_url"
    else
      git remote set-url "$REMOTE_NAME" "$remote_url"
    fi
  else
    if [[ "$DRY_RUN" -eq 1 ]]; then
      echo "[dry-run] Would add remote '$REMOTE_NAME' -> $remote_url"
    else
      git remote add "$REMOTE_NAME" "$remote_url"
    fi
  fi
}

if [[ "$repo_created_or_exists" -eq 0 ]]; then
  if command -v gh >/dev/null 2>&1; then
    if gh auth status -h github.com >/dev/null 2>&1; then
      create_with_gh "$full_repo"
      repo_created_or_exists=1
    else
      echo "gh is installed but not authenticated. Run: gh auth login" >&2
      exit 1
    fi
  else
    create_with_api "$OWNER"
    repo_created_or_exists=1
  fi
fi

if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "[dry-run] Would push branch '$BRANCH' to remote '$REMOTE_NAME'."
else
  git push -u "$REMOTE_NAME" "$BRANCH"
fi

echo "Repository sync complete for '$full_repo'."
