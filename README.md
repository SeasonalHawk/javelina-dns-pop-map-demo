# Javelina DNS Map

Interactive global DNS Point-of-Presence map for Javelina DNS.

## Features

- Interactive world map with 30 DNS POP locations.
- Continent-based filtering with per-continent node counts.
- Hover details for location, country, and region metadata.
- Zoom and pan controls for map exploration.

## Tech Stack

- React 18
- Vite 5
- JavaScript (JSX)

## Prerequisites

- Node.js 18+ (Node 20+ recommended)
- npm 9+

## Local Lifecycle Commands

Use these commands as the standard workflow:

```bash
npm run project:init
npm run services:stop
```

What they do:

- `npm run project:init`: installs dependencies (if needed) and starts local services.
- `npm run services:start`: starts the Vite dev server, tracks PID in `.devserver.pid`, and prints local/LAN URLs.
- `npm run services:stop`: stops the tracked PID and clears listeners on the configured app port.

Default app port is `3010`. Override with `APP_PORT` if needed.

## Manual Run Commands

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Project Structure

- `src/`: React app source (`src/javelina-dns-pop-map.jsx` is the main visualization component)
- `public/`: static assets
- `scripts/`: local service lifecycle scripts
- `docs/`: repository notes, changelog, and standards documentation

## Create And Push GitHub Repo (One Command)

Run from project root:

```bash
npm run repo:create -- --name <repo-name> --visibility public
```

Example:

```bash
npm run repo:create -- --name javelina-dns-pop-map-demo --visibility public
```

What this command does:

- stages and commits local changes (if any)
- creates the GitHub repository
- sets/uses `origin`
- pushes `main` with upstream tracking

Authentication options:

- Option A (recommended): install and login with GitHub CLI
```bash
brew install gh
gh auth login
```
- Option B: use token mode (if `gh` is not installed)
```bash
export GITHUB_TOKEN=<github_token>
npm run repo:create -- --name <repo-name> --owner <github-username>
```

## Development Workflow

- Default branch: `main`
- Keep commits focused and descriptive.
- Update docs when behavior/config changes.
- Open PRs with summary and verification steps.

For code/config commits, stage at least one docs update:
- `README.md`
- `docs/PROJECT_NOTES.md`
- `docs/CHANGELOG.md`
- `docs/REPOSITORY_OVERVIEW.md`

## Repository Standards

- Notes: `docs/PROJECT_NOTES.md`
- Changelog: `docs/CHANGELOG.md`
- Repository context: `docs/REPOSITORY_OVERVIEW.md`
- Comment format policy: `docs/COMMENT_FORMAT.md`

## Contributing

See `CONTRIBUTING.md`.

## Security

See `SECURITY.md`.
