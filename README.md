# Syntaxle

A Wordle-style **daily code-reconstruction puzzle game** built with React, TypeScript, and Tailwind CSS. Write short, idiomatic code snippets in a numbered multi-line editor to match each day's goal and expected output within **6 attempts**.

# play here : 
https://syntaxle.samuelcarillo123456.workers.dev/

## Features

- **One Global Puzzle Per Day (UTC):** Deterministic daily rotation from a seeded shuffle of **36 unique programming concepts** across **4 languages** (**144 total variants**), resetting at `00:00 UTC` with a live countdown timer.
- **Cross-Language Support:** Play every daily puzzle in **Python 3.12**, **JavaScript (ES2022+)**, **C# 12 / .NET 8**, or **C++20** with explicit library/API conventions shown in the prompt.
- **Numbered Multi-Line Editor & Live Syntax Checks:**
  - Left-gutter Wordle status squares (`🟩` exact line, `🟨` needed tokens in wrong order/syntax issue, `⬜` not part of target).
  - Scroll-synchronized **inline token highlights** inside the editor with an **Inline + Gutter / Gutter Only / Minimal** assist toggle.
  - Lightweight per-line syntax checks (missing `:` in Python, missing `;` in C#/C++, unclosed quotes/brackets).
- **Smart Deduction (No False Yellows):**
  - **Alpha-Equivalence:** Accepts valid local/loop variable renames (e.g., `i` vs `x`) when consistently bound, while enforcing required/context identifiers.
  - **Semantic Normalization:** Treats equivalent accumulator forms (`cnt++`, `cnt += 1`, `cnt = cnt + 1`) cleanly.
  - **Strict Token Budgeting:** Prevents false yellows on redundant context lines or extra duplicate tokens.
- **Language Hint Bank:** 44-token categorized hint bank (`Show All` / `Found` / `Hide`) that syncs `🟩` / `🟨` / `⬜` states across attempts and supports click-to-insert.
- **Post-Round Reveal & Anti-Spoiler Share:** Displays the syntax-highlighted reference solution, step-by-step execution trace, and a copyable emoji grid (`Syntaxle #1 (Python) — 2/6`).

## Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS v4, Lucide Icons
- **Build & Test:** Vite, Vitest

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Run unit tests
npm test

# Build for production
npm run build
```

## Project Structure

```text
public/
  logo.svg                   # Custom numbered-textbox SVG logo & favicon
src/
  components/
    CodeEditorBoard.tsx      # Numbered multi-line editor, gutter & inline highlights
    CompletionCard.tsx       # Reference solution, execution trace, share & UTC countdown
    StatsAndRulesModal.tsx   # Player statistics & how-to-play modals
    SyntaxleLogo.tsx         # SVG brand logo component
    TargetBanner.tsx         # Goal, context, API convention & expected output
    TopBar.tsx               # Header with Daily # badge, stats & help triggers
    WordBank.tsx             # Filterable 44-token Language Hint Bank
  data/
    languageHints.ts         # Language distractor pools & hint-bank builder
    puzzles.ts               # Core puzzles (#1–#12)
    puzzlesExtra.ts          # Extended puzzles (#13–#36)
  engine/
    alphaEquiv.ts            # Alpha-equivalence & semantic token normalization
    daily.ts                 # Seeded shuffle, UTC daily rotation & countdown
    deduction.ts             # Line/token Wordle evaluator & anti-spoiler share grid
    syntaxCheck.ts           # Lightweight per-line syntax checker
    syntaxHighlight.ts       # Multi-language syntax highlighter
    tokenizer.ts             # Deterministic code tokenizer
  hooks/
    useSyntaxleState.ts      # Daily localStorage persistence & UTC rollover
```
