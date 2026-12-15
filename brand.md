# مَجمَع — brand system

Rules a built screen can be checked against. Three colours, one accent, one type scale, and a hard
rule for long Arabic project names. The values below are given per direction so the same rules hold
whichever direction he picks; only the hex values move.

## 1. The three colours, and how much of the screen each may take

| Role | Job | Share of any screen | Direction A | Direction B | Direction C |
| --- | --- | --- | --- | --- | --- |
| Base dark | text, and the one dark field when a screen needs weight | 8–15% | `#171310` | `#0f1419` | `#0c0c0c` |
| Light neutral | the page itself; the mood | 70–85% | `#f7f2e8` | `#f6f7f8` | `#f4f1ea` |
| Accent | actions and state only | **≤ 5%** | `#8f3f1e` | `#0f1419`\* | `#ff4a1c` |

\* Direction B has no decorative accent by design; its accent is the ink itself, and status colour
(olive open, amber startup, indigo idea) is state, not decoration.

The ratio is the rule, not a suggestion. If a screen reads as "the accent colour with some text on
it", the accent is over-used. Measured as area, not as count.

## 2. The accent

**Allowed:** a primary button and its hover; the current tab or filter; a focus ring; an unread
count; an error or destructive state; a single rule or marker that points at one number that matters.

**A defect:** accent used as a section label colour, accent used for kickers or eyebrows, accent on
more than one button in a viewport, accent on a heading, accent as a background block that carries
more than 60 words, accent on an icon that is not an action, accent on a badge that is not state.

**Two-accent test:** screenshot the screen, blur it, and look at where the eye lands. It must land on
the primary action, or on the one number the screen exists to show. If it lands anywhere else, the
accent is misplaced.

## 3. Type scale, Arabic first

Two weights do the work: **400** for body and **700/800** for display. Nothing in between is needed,
and no third weight is introduced for "emphasis" — size and space carry emphasis.

| Step | Size / line height | Weight | Use |
| --- | --- | --- | --- |
| Display | 64–76 / 1.1 | 800–900 Kufi | one per screen: the landing statement, or a project name |
| Title | 40–52 / 1.2 | 700 | project name on its page in A, section titles in C |
| Heading | 22–26 / 1.35 | 700 | section headings |
| Body | 16–17.5 / **1.75–1.95** | 400 | all reading text; never below 16px |
| Small | 13–14 / 1.6 | 400 | metadata, table cells |
| Micro | 11–12 / 1.5 | 400 mono | counts, timestamps, column headers |

Arabic never takes letter-spacing. Latin fragments inside Arabic (handles, URLs, dates) get
`dir="ltr"` on their own span, or the bidi algorithm will reverse the `@`.

## 4. Long project names

The hardest real case: "متجرك مفتوح المصدر" is fine, "منصة إدارة المشاريع مفتوحة المصدر للفرق الصغيرة"
is not.

- **Cards and table rows:** two lines maximum. Then `-webkit-line-clamp: 2` with the full name in
  the link's `title`, never a mid-word cut.
- **Project page:** the display step drops one size at 24 characters and two sizes at 40, so the
  name never wraps to four lines. Measured by character count, not by eye.
- **Never** hyphenate Arabic, never break inside a word, and never reduce below the Title step on a
  project page: the name is the page's subject.

## 5. Tokens

```
--base:      #0c0c0c   /* text, dark fields */
--neutral:   #f4f1ea   /* page */
--surface:   #fffdf9   /* cards on the neutral */
--rule:      #e2d7c7   /* hairlines only, never text */
--accent:    #ff4a1c   /* actions and state */
--accent-ink:#120a06   /* text on the accent */
--muted:     #6b655c   /* secondary text, min 4.5:1 on neutral */
```

## 6. Checkable checklist

Before any screen ships:

1. Accent covers ≤ 5% of the area, and every accent pixel is an action, a state, or the one number.
2. Exactly one accent button in the viewport.
3. Body text ≥ 16px, line height ≥ 1.75, no letter-spacing anywhere in Arabic.
4. Every handle, URL and figure is wrapped in an LTR span and does not reverse.
5. A long name (40+ chars) does not break the layout at 360px, 768px and 1440px.
6. Contrast: body ≥ 4.5:1, large text ≥ 3:1, borders that carry meaning ≥ 3:1.
7. Focus ring visible on every control, in the accent colour, 2px offset.
8. No colour used decoratively that is not in the token list.

## 7. Critique of the three directions against these rules

Run on the rendered screens, not on intent.

- **A — المجلة.** Accent discipline is clean: clay appears only on kickers, the standfirst rule and
  the compensation line. **Violation:** kickers are section labels, which the rules above call a
  defect; they should be `--muted` and the accent kept for the one open-role marker. **Violation:**
  stage labels were English in the first render (fixed). Body 17.5/1.95 passes.
- **B — اللوحة.** No decorative accent at all, so it passes the accent rules by default. **Defect:**
  the blurred-screen test lands nowhere, because nothing is accented: the primary action and the
  "needs a decision" count both read as grey. Fix by promoting the decision count to the accent, and
  keeping every other control neutral.
- **C — الصوت العالي.** The closest to the reference he sent, and the one that breaks its own rule
  most often: accent appears on the hero kicker, the card index numbers, the section numbers and the
  apply button in the same screen. **Fix, applied to the direction files:** kickers and index numbers go `--muted`; the accent is
  left on the hero phrase, the title of the open-role panel, and the apply action. The panel itself
  sits on the neutral surface, because an accent block carrying prose is a defect by these rules. Grey on black (#8f8a80 on #0c0c0c) measures 4.4:1 and must not be used below
  16px; raise it to #a8a29a for body-size text.

The last item is the point of this file: C is the direction he is most likely to pick, and it is the
one that needed the most discipline. The rules exist so the next screen does not need this argument.
