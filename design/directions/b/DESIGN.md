# الاتجاه الثاني — اللوحة

**Premise:** a working surface for people who scan many projects fast: a filter rail, a dense table,
and every number visible at a glance.

## Why this could be right
The person who comes back every week wants throughput, not atmosphere: what is new, what is open,
what needs a decision. A table answers that in one screen and stays honest as the board grows to
hundreds of projects. It is the direction that scales furthest with the least redesign.

## Type
- Noto Sans Arabic at 13px for the table, 12.5px for controls, 22px for the page title. Dense but
  never below 12px, and line height stays at 1.6 so Arabic does not clot.
- Mono for numbers, counts and column headers in uppercase, so figures align in a column.

## Colour
White surfaces on #f6f7f8, one ink #0f1419 for text and the primary button, and status colours only
as meaning: olive for open, amber for startup, indigo for idea. No accent used decoratively.

## Layout
- App shell: 52px top bar, 240px filter rail on the start side, table filling the rest.
- Rows are 60px: name and tagline in the first column, then kind, stage, open roles, team size.
- Project page: header with breadcrumb and title, then roles table, activity, updates in the main
  column, and metadata, team and the apply action in a 280px side panel.

## RTL
The rail is the first column, so it sits on the right. Numbers use LTR spans so handles and figures
never reverse, and column order runs right to left without mirroring the table semantics.

## Critique
The most useful of the three and the least lovable: it reads like an admin tool, and nothing on the
page says "this is a place where people build things together". Two fixes before shipping it: give
the first column a small cover or kind colour bar so the eye has something to land on, and promote
the "what needs a decision" count from a grey line in the top bar to a real panel, because that is
the reason to return.
