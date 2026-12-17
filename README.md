# Syntaxle

A Wordle-style **daily code-reconstruction puzzle game** built with React, TypeScript, Tailwind CSS, and Neon Postgres. Write short, idiomatic code snippets in a numbered multi-line editor to match each day's goal and expected output within **6 attempts**.

## Play Here

https://syntaxle.samuelcarillo123456.workers.dev/

## Features

- **One Global Puzzle Per Day (UTC):** Deterministic daily rotation (`00:00 UTC` reset with a live countdown timer) backed by Neon Postgres, starting from the launch epoch (`2026-12-17 UTC`).
- **Cross-Language Support:** Play every daily puzzle in **Python 3.12**, **JavaScript (ES2022+)**, **C# 12 / .NET 8**, or **C++20** with explicit library/API conventions shown in the prompt. Language selection locks once you submit your first guess of the day.
- **Numbered Multi-Line Editor & Live Syntax Checks:**
  - Left-gutter Wordle status squares (`🟩` exact line, `🟨` needed tokens in wrong order/syntax issue, `⬜` not part of target).
  - Scroll-synchronized **inline token highlights** inside the editor with an **Inline + Gutter / Gutter Only / Minimal** assist toggle.
  - Lightweight per-line syntax checks (missing `:` in Python, missing `;` in C#/C++, unclosed quotes/brackets).
- **Server-Side Smart Deduction (No False Yellows):**
  - **Alpha-Equivalence:** Accepts valid local/loop variable renames (e.g., `i` vs `x`) when consistently bound, while enforcing required/context identifiers.
  - **Semantic Normalization:** Treats equivalent accumulator forms (`cnt++`, `cnt += 1`, `cnt = cnt + 1`) cleanly.
  - **Strict Token Budgeting:** Prevents false yellows on redundant context lines or extra duplicate tokens.
  - **Anti-Spoiler API & Rate Limiting:** Solutions and execution traces stay on the server until a round is won or all 6 attempts are used, with Neon-backed per-client/IP daily rate limiting.
- **Language Hint Bank:** Categorized token hint bank (`Keywords & Built-ins`, `Variables & Identifiers`, `Operators`, `Literals & Values`, `Delimiters & Punctuation`) with `Show All` / `Found` / `Hide` filters, live `🟩` / `🟨` / `⬜` syncing, and click-to-insert.
- **Post-Round Reveal & Share:** Displays the syntax-highlighted reference solution, step-by-step execution trace, `localStorage`-persisted player stats/streaks, and a copyable emoji grid (`Syntaxle #1 (Python) — 2/6`).

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend & Database:** Neon Serverless Postgres (`@neondatabase/serverless`), Cloudflare Workers (`worker.ts`, `wrangler.jsonc`)
- **Build & Test:** Vite, Vitest

## Getting Started

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   Copy `.env.example` to `.env.local` (or `.env`) and set your Neon Postgres connection strings (or pull them with the Neon CLI):

   ```bash
   DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require
   DATABASE_URL_UNPOOLED=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require
   ```

   Initialize the database schema using [`server/schema.sql`](server/schema.sql) and ensure puzzles are seeded in `syntaxle_puzzles` and `syntaxle_puzzle_variants`.

3. **Run locally, test, and build:**

   ```bash
   # Start the Vite dev server (includes local /api/daily and /api/guess middleware)
   npm run dev

   # Run unit tests
   npm test

   # Type-check and build for production
   npm run build

   # Preview the production build
   npm run preview
   ```

## Project Structure

```text
api/
  daily.ts                   # Web-standard GET /api/daily handler
  guess.ts                   # Web-standard POST /api/guess handler
public/
  favicon.svg                # Favicon SVG
  icons.svg                  # UI icon sprite
  logo.svg                   # Custom numbered-textbox SVG logo
server/
  db.ts                      # Neon serverless SQL client helper
  handlers.ts                # Daily puzzle fetch, server-side grading & rate limiting
  schema.sql                 # Postgres tables (puzzles, variants, rate limits)
src/
  components/
    CodeEditorBoard.tsx      # Numbered multi-line editor, gutter & inline highlights
    CompletionCard.tsx       # Reference solution, execution trace, share & UTC countdown
    StatsAndRulesModal.tsx   # Player statistics & how-to-play modals
    SyntaxleLogo.tsx         # SVG brand logo component
    TargetBanner.tsx         # Goal, context, API convention & expected output
    TopBar.tsx               # Header with Daily # badge, stats & help triggers
    WordBank.tsx             # Filterable categorized Language Hint Bank
  engine/
    __tests__/
      deduction.test.ts      # Deduction & grading tests
      render.test.ts         # Rendering tests
    alphaEquiv.ts            # Alpha-equivalence & semantic token normalization
    daily.ts                 # UTC date keys, launch epoch & countdown helpers
    deduction.ts             # Word bank status aggregation & share grid generator
    syntaxCheck.ts           # Lightweight per-line syntax checker
    syntaxHighlight.ts       # Multi-language syntax highlighter
    tokenizer.ts             # Deterministic code tokenizer
  hooks/
    useSyntaxleState.ts      # API fetching, localStorage persistence & UTC rollover
  types/
    puzzle.ts                # Shared TypeScript types and language metadata
  App.tsx                    # Main application layout & round orchestration
  index.css                  # Tailwind CSS v4 styles
  main.tsx                   # React entry point
neon.ts                      # Neon branch configuration (@neon/config)
vite.config.ts               # Vite config with local dev API middleware
worker.ts                    # Cloudflare Worker entry point (/api/* + static assets)
wrangler.jsonc               # Cloudflare Workers & SPA asset configuration
```
