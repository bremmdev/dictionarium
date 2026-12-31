# Grammar page widths

Every section on /grammar/* is a `GrammarSection` (`src/components/GrammarSection.tsx`). Its direct children sit in one centred column, set by `.grammar-section > *` in `styles.css`. A `max-w-*` utility on a child overrides it, because utilities outrank the components layer.

| Width | Class | For |
| --- | --- | --- |
| 48rem | default, or `max-w-reading` when nested | prose, h3s, accordions, notes, and tables that fit |
| 56rem | `max-w-wide` | tables that would wrap at 48rem, figures, the verb tabs, two-table grids |
| page | `max-w-none` | grids of whole paradigms side by side |

**When a table goes wide:** set its width to `max-content` in the browser. If that is over 768px, it gets `max-w-wide`; otherwise it stays in the reading column. Measured 2026-12-09: wide are Filing a verb's principal parts and perfect stems, the tense table, the moods table, the gender table, both adjective tables, the demonstratives and the nine pronominal adjectives.

Nested blocks (a paradigm group, `GenderedParadigm`) are not direct children, so their own prose takes `mx-auto max-w-reading` explicitly.

On phones every width is wider than the screen, so this only changes desktop; wide tables still scroll inside their own box there.

# Banner edge

Every `Banner` ends in a band of loose mosaic tiles (`src/assets/mosaic-band.svg`, repeated) in the same palette as the language switch's tiles. It lies inside the banner's bottom padding, so it never pushes the search field down. From `md` it is as wide as the banner's content and stands on a full-width hairline, so it doesn't stretch across large screens. Below `md` it runs edge to edge without the line, and shows only the lower two rows because the padding there can be 32px. Forced colours get just the line.
