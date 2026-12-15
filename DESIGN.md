# DESIGN.md — مَجمَع

A design system for an Arabic-first product. Written before the screens, applied to every screen,
then critiqued and audited against itself.

## The one idea

مَجمَع is a workshop, not a lobby. The interface should feel like a well-kept archive of things
people are building: paper, ink, a clay stamp, and quiet rules. Not a dashboard, not a landing page
with gradients. A visitor should be able to read a project page the way they read a printed card.

## Voice

- Arabic first, and written as a person would say it: "قول محتاج إيه" not "حدد احتياجاتك".
- English locale is a real translation, not a fallback.
- Numbers stay Latin digits in both locales for dates and counts (readability in forms), Arabic
  words around them.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `paper` | #fbf7f1 | page background, warm and low-glare |
| `paper-2` | #f3ece2 | secondary surfaces, footer, table headers |
| `card` | #fffdf9 | cards, forms |
| `line` | #e2d7c7 | hairlines; the whole system is built on 1px rules |
| `ink` | #14110f | primary text |
| `ink-soft` | #4a423c | secondary text |
| `ink-mute` | #7a6f66 | metadata |
| `clay` | #b4552d | primary action, active state, one accent only |
| `olive` | #4f6b4a | success, "open" states |
| `gold` | #c08a2e | "example" and pending markers |
| `danger` | #a3311f | destructive, report |

No gradients. No shadows heavier than a hairline. Colour carries meaning: clay = act, olive = open,
gold = example, danger = destructive.

## Type

- IBM Plex Sans Arabic, self-hosted, 400/500/600/700.
- Body 16px minimum, line-height 1.75 (Constitution X.1). Never below 14px anywhere.
- Headings 600, tight leading (1.35), no letter-spacing tricks in Arabic.
- Arabic must never be letter-spaced; Latin labels may use small caps sparingly.
- Numbers and Latin fragments inside Arabic inherit the same family for a consistent baseline.

## Space and layout

- 8px scale, generous: sections breathe at 48–72px.
- Max content width 74rem; the reading column on a project page is ~46rem.
- Hairline rules separate sections instead of boxes inside boxes.
- Cards: 14px radius, 1px `line`, no shadow. Hover raises the border colour, not the card.

## Direction

RTL is the base. Only logical properties (`ps/pe`, `ms/me`, `start/end`, `text-align: start`). A
screen is never built LTR and mirrored. Icons that imply direction (arrows, chevrons) are mirrored
with `rtl:rotate-180` where they carry meaning.

## Components

- **Project card**: kind chip + name + tagline, owner handle, stage, open roles count, tags. The
  name is the largest text on the card; nothing else competes.
- **Kind chip**: idea = dashed border (nothing built yet), project = solid line, open source =
  olive tint, startup = gold tint. The visual difference is the taxonomy.
- **Compensation label**: always the same words, always visible, never hidden behind a tooltip.
  Unpaid is written "تطوع · بدون مقابل" exactly.
- **Needs block**: on the project page, above the fold. A project page that does not say what it
  needs is a portfolio, and we are not building a portfolio.
- **Empty state**: says what is missing and offers one action. Never a shrug.

## States

Every list has: loading (skeleton lines, no spinner), empty (one sentence + one action), error
(Arabic sentence + retry). Forms show field errors next to the field, in Arabic, and keep the
typed values.

## Accessibility

- 4.5:1 minimum on body text, 3:1 on large text and borders that carry meaning.
- Visible focus ring (2px clay, 2px offset) on every interactive element.
- Skip link first in the DOM. Landmarks: header, nav, main, footer.
- Keyboard path through signup → publish → apply with no traps.
