# Grammar page widths

Every section on /grammar/* and /numbers is a `GrammarSection` (`src/components/GrammarSection.tsx`). Its direct children sit in one centred column, set by `.grammar-section > *` in `styles.css`. A `max-w-*` utility on a child overrides it, because utilities outrank the components layer.

| Width | Class | For |
| --- | --- | --- |
| 48rem | default, or `max-w-reading` when nested | prose, h3s, accordions, notes, and tables that fit |
| 56rem | `max-w-wide` | tables that would wrap at 48rem, figures, the verb tabs, two-table grids |
| page | `max-w-none` | grids of whole paradigms side by side |

**When a table goes wide:** set its width to `max-content` in the browser. If that is over 768px, it gets `max-w-wide`; otherwise it stays in the reading column. Measured 2026-12-09: wide are Filing a verb's principal parts and perfect stems, the tense table, the moods table, the gender table, both adjective tables, the demonstratives and the nine pronominal adjectives.

Nested blocks (a paradigm group, `GenderedParadigm`) are not direct children, so their own prose takes `mx-auto max-w-reading` explicitly.

On phones every width is wider than the screen, so this only changes desktop; wide tables still scroll inside their own box there.
