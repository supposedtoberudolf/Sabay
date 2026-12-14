# Sabay — Design System & Architecture

**Sabay** ("together" in Filipino) is a mobile-first academic study companion prototype for ENG205 Design Thinking. Aesthetic direction: **Dark-mode-first Academic Notebook** — crisp ink-on-slate surfaces, measured ochre callouts, tabular monospace metrics, and quiet structural dividers.

---

## 1. Color Palette

### Dark Theme (`.dark` / `:root`, default)
| Token | Value | Role |
|---|---|---|
| `--bg-canvas` | `#101113` | App background |
| `--bg-surface` | `#17191C` | Elevated panels, nav bars, inputs |
| `--bg-hover` | `#1F2227` | Interactive hover / subtle fill |
| `--border-hairline` | `#262930` | `1px` dividers and panel outlines |
| `--text-primary` | `#F4F2ED` | Primary headings and body copy |
| `--text-secondary` | `#9CA0A8` | Muted metadata, captions, secondary labels |
| `--accent-primary` | `#E0A12E` | Primary CTA fill and active highlights |
| `--accent-hover` | `#EAAD3E` | Hover state for primary CTA |
| `--accent-fg` | `#101113` | Text/icon on `--accent-primary` |
| `--accent-text` | `#E0A12E` | Inline accent links / active labels |
| `--accent-subtle` | `rgba(224, 161, 46, 0.12)` | Soft ochre tint for active pills/tags |
| `--semantic-sage` | `#4ADE80` | Completed state, within-cap indicators |
| `--semantic-sage-subtle` | `rgba(74, 222, 128, 0.12)` | Sage tag/alert tint |
| `--semantic-vermilion` | `#F87171` | Overload warnings and error states |
| `--semantic-vermilion-subtle` | `rgba(248, 113, 113, 0.10)` | Vermilion warning surface tint |

### Light Theme (`.light` on `<html>`, paper canvas — NEVER `#FDF8EE`)
| Token | Value | Role |
|---|---|---|
| `--bg-canvas` | `#F7F6F2` | Paper canvas background |
| `--bg-surface` | `#FFFFFF` | Elevated panels, nav bars, inputs |
| `--bg-hover` | `#EFECE6` | Interactive hover / subtle fill |
| `--border-hairline` | `#E4E2DC` | `1px` dividers and panel outlines |
| `--text-primary` | `#141518` | Primary headings and body copy |
| `--text-secondary` | `#575B64` | Muted metadata, captions, secondary labels |
| `--accent-primary` | `#B87D14` | Primary CTA fill and active highlights |
| `--accent-hover` | `#A16D10` | Hover state for primary CTA |
| `--accent-fg` | `#141518` | Text/icon on `--accent-primary` |
| `--accent-text` | `#8A5B0A` | Accessible ochre text on light surfaces |
| `--accent-subtle` | `rgba(184, 125, 20, 0.10)` | Soft ochre tint for active pills/tags |
| `--semantic-sage` | `#16A34A` | Completed state, within-cap indicators |
| `--semantic-sage-subtle` | `rgba(22, 163, 74, 0.10)` | Sage tag/alert tint |
| `--semantic-vermilion` | `#DC2626` | Overload warnings and error states |
| `--semantic-vermilion-subtle` | `rgba(220, 38, 38, 0.08)` | Vermilion warning surface tint |

---

## 2. Typography

- **Headings (`font-heading`):** `Space Grotesk`, upright only, weights `500`, `600`, `700`.
- **Body & UI (`font-sans`):** `DM Sans`, weights `400`, `500`, `600`.
- **Data, Math, Timestamps & Counters (`font-mono`):** `IBM Plex Mono`, weights `400`, `500`, `600`, with `font-variant-numeric: tabular-nums`.

---

## 3. Geometry & Rhythm

- **Spacing scale (strict 4px grid):** `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`.
- **Border radii:**
  - `6px` for buttons, inputs, tags, and segmented tabs.
  - `8px` for panels and top-level containers.
  - `4px` for checkboxes.
- **Hierarchy & Borders:** Use crisp `1px` horizontal dividers (`border-hairline`) and intentional whitespace instead of nested card-in-card borders.
- **Action Restraint:** A single solid ochre CTA (`bg-accent text-accent-fg`) per view; secondary actions use hairline borders or subtle ghost/surface fills.
- **Browser Surfaces:** Focus-visible outlines (`2px solid var(--accent-primary)`), text selection, and tabular numerals are themed to the notebook palette.

---

## 4. Strictly Banned Anti-Slop Checklist

- Zero `Inter`, `Instrument Serif`, or generic system sans as primary faces.
- Zero purple/teal/mint gradients, neon glows, or glossy blobs.
- Zero cartoon SVG illustrations.
- Zero system emojis in UI, navigation, or cards (use `lucide-react` or crisp geometric SVG marks).
- Zero `rounded-full` pills on buttons, nav tabs, or tags.
- Zero nested card-in-card borders.
- Zero trailing arrows (`->` or `→`) on non-external buttons or links.
- Zero pulsing status dots.
- Zero centered wall-of-text heroes or vanity 3-column stat banners.
- Zero italic words in headings.
