# Sabay Implementation Tasks

## Stage 1: Architecture & Design System
- [x] Document design tokens, typography, geometry, and anti-slop rules in `DESIGN.md`
- [x] Initialize Vite + React 18 + TypeScript + Tailwind CSS v3.4 + `lucide-react` project and install dependencies
- [x] Configure `index.html`, `src/index.css`, and `tailwind.config.js` with dark-first `.dark` / `.light` tokens and Google Fonts
- [x] Define strict TypeScript interfaces (`src/types/sabay.ts`) and realistic UST/STEM seed data (`src/data/seedData.ts`)
- [x] Implement shared state and persistence (`src/context/SabayContext.tsx`) with `sabay_state_v1` and `sabay_theme_v1`
- [x] Build responsive `NavigationShell` (desktop segmented tabs + mobile bottom tab bar) and placeholder views

## Stage 2: Overview & Stuck Board
- [x] Implement `OverviewView` with Hypothesis Ledger metrics, quick navigation actions, and demo reset
- [x] Implement `StuckBoardView` with subject filters, anonymous Filipino pseudonyms, upvote toggle, hint replies (`Classmate` / `TA Lia`), slot claiming, and new post composer

## Stage 3: Micro-Block Planner
- [x] Implement `PlannerView` with daily constraint caps (`Mon`–`Sat`), 3-step micro-block allocation, overload warning (>= 85% cap), move-to-Saturday helper, and lesson add/remove

## Stage 4: Training Wheels
- [x] Implement `TrainingWheelsView` with problem selector, step-by-step attempt submission, Socratic 2-step hints (never full answers), and Flag to Stuck Board flow

## Stage 5: Cross-View Integration & Polish
- [ ] Verify Training Wheels -> Stuck Board highlight navigation (`highlightedPostId`)
- [ ] Audit dark/light contrast, mobile `390px` fit, touch targets (`>= 44px`), and zero anti-slop violations

## Stage 6: Verification & Final Checks
- [x] Run `npx.cmd tsc --noEmit` and `npm.cmd run build` cleanly
- [x] Inspect rendered views across desktop and mobile breakpoints
