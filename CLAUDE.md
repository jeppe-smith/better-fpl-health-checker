# Better FPL Health Checker

## Project Overview

A health checker that verifies the **Better FPL** Chrome extension is working correctly on fantasy.premierleague.com. It uses Playwright to load the site with the extension installed, runs action-based test flows (navigate, click, check selectors, etc.), and sends Slack alerts when any action fails.

## Architecture

- **Runtime**: Runs on a VPS with a daily cron job
- **Flow**: Fresh git pull of extension repo → build extension → launch Playwright with extension → log in to FPL → run action flows → report failures to Slack
- **Language**: TypeScript (NodeNext modules, ES2022 target)
- **Package manager**: npm
- **Browser**: Playwright `chromium.launchPersistentContext` (required for loading unpacked Chrome extensions)

## Action-Based Test Flows

Health checks are defined as ordered sequences of **actions** in `src/config.ts`. Each flow targets a feature of the extension and consists of steps like:

- `navigate` — go to a URL
- `click` — click an element matching a selector (with descriptive label)
- `exists` — assert a selector is present in the DOM
- `visible` — assert a selector is visible on screen
- `type` — type text into an input
- `wait` — wait for a selector to appear (with timeout)

Each action has a human-readable `description` (e.g. "Click Points link in nav") used in Slack failure reports so it's immediately clear what broke.

If any action in a flow fails, the failure (with flow name, action description, selector, and error) is collected and reported to Slack after all flows complete.

## Key Design Decisions

- The Better FPL extension repo is **private on GitHub** — requires SSH key or token for cloning
- Test flows defined in a **TypeScript config file** as action sequences
- FPL site **requires login** — login is a built-in step before flows run
- Credentials and secrets via **environment variables** (not .env files)
- Extension requires a **build step** after pulling (npm install + build)

## Environment Variables

| Variable | Description |
|---|---|
| `SLACK_WEBHOOK_URL` | Slack incoming webhook for failure notifications |
| `FPL_EMAIL` | Email for fantasy.premierleague.com login |
| `FPL_PASSWORD` | Password for fantasy.premierleague.com login |
| `EXTENSION_REPO_URL` | Git clone URL for the Better FPL extension repo |

## Project Structure

```
├── CLAUDE.md
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts          # Entry point — orchestrates the full check flow
│   ├── config.ts         # Action flow definitions (navigate, click, exists, etc.)
│   ├── browser.ts        # Playwright browser/extension setup (persistent context)
│   ├── auth.ts           # FPL login flow
│   ├── runner.ts         # Executes action flows, collects failures
│   ├── slack.ts          # Slack failure notification
│   └── extension.ts      # Git clone/pull + build extension
```

## Commands

- `npm run build` — Compile TypeScript to `dist/`
- `npm run check` — Build and run the health check
- `npm run typecheck` — Type check without emitting

## Conventions

- Use `node:` prefix for Node.js built-in imports (e.g. `import { execSync } from "node:child_process"`)
- Prefer `async/await` over callbacks
- No default exports — use named exports
- Keep error messages descriptive for Slack readability
- No `.env` files — all config via environment variables
