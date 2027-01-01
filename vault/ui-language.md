# UI language

Decided 2026-12-28. The site's own labels are English by default, and a switcher in the header sets them to Latin. Before this, buttons and headings were always Latin, with English only for screen readers. That kept novices out: someone who can't read *Quaere* can't find the search button, and the hidden gloss helped nobody who could see the page.

The term is in `GLOSSARY.md` under *Interface*.

## What follows it

**Short labels switch, sentences don't.** Until later on 2026-12-28 only the labels that had always been Latin switched, so *Next* or *Start over* stayed English beside *Praesēns*. A reader who chooses Latin should not meet a half-translated page.

| Text | English | Latin |
| --- | --- | --- |
| Buttons and links | Search | *Quaere*, with the hidden gloss "(search)" |
| Short messages | Nothing found. | *Nihil inventum.* |
| Banner titles and their tooltips | Latin, word by word. | *Verba sub manū.* |
| Section titles and jump links | Cases | *Cāsūs* |
| Tense, mood, voice and part of speech | Present | *Praesēns* |
| Grammar terms in tables and chips: case, number, gender, person | Nominative | *Nōminātīvus* |
| Declensions and conjugations by number | 2nd | *II* |
| The menus and their pages | Resources | *Subsidia* |
| The grammar line on a search result | noun · 2nd decl. | *nōmen · dēcl. II* |
| Admin screens | Add word | *Scrībe* |
| Announcements and help text that name a label | Not saved. | *Nōn licet.* |

## What never does

- **The dictionary's content:** lemmas, forms, examples, senses.
- **Sentences:** explanations, captions, descriptions, feedback on an answer, and column headings that describe (*What it marks*, *Watch out for*). Page titles in the tab too. They are English in both. That is why the document stays `lang="en"` whatever is chosen.
- **The site's name**, *Dictionarium Latinum*.
- **The editor's forms:** field labels on the admin screens, the password field, the figures on Stats, and the menu name *Admin*.
- **The frequency bands** (Core, Common, Uncommon, Rare), and the line that says why a form matched a search.
- **Latin words that a heading names** (*sum*, *ipse*). The words are the subject. What joins them does switch: *Ipse et īdem* is *Ipse* and *īdem* in English.

## How to write a label

On screen, `<UiLabel>` (`src/components/ui-language/UiLabel.tsx`). It sets `lang="la"` and the gloss, so the element around it carries neither:

```tsx
<Button type="submit"><UiLabel la="Quaere" en="Search" /></Button>
<UiLabel la="Adde" en="Add" gloss="add entry" />
<UiLabel la="Nihil inventum." en="Nothing found." gloss={null} />
```

`gloss` defaults to the English in lower case. Pass `null` only when English beside the label already explains it: a message with its sentence, a section title with its text and its glossed jump link. In English there is no Latin and no gloss.

A banner's title is a `<BannerTitle>` (`src/components/BannerTitle.tsx`), which takes both titles and their tooltips. The Latin tooltip translates the title. The English one says something about the English word, and is left out where there is nothing to say. Banner titles switched from 2027-01-01; before that they were Latin in both.

For a flat string, such as an announcement, `useUiText()`. Call it inside an effect event, so that switching the language doesn't announce an old message again.

A term used in more than one place goes in `src/components/ui-language/terms.ts`, so it is never translated two ways. Table columns and cells, jump links and the grammar line take such a pair as it is; `<AnyLabel>` renders either a pair or plain text.

A new Latin label always comes with its English. Latin on its own is only for the exceptions above.

## Where the choice is kept

In a cookie, `dictionarium-ui-language`, for a year. The root loader reads it, so the first render is already right. Anything but `la` is English.

The server sets it (`saveUiLanguage`), because Safari drops a cookie written by a script after seven days. The page switches at once and doesn't wait for the save; if that fails, the choice lasts until the next load.

## The switch

See-through mosaic tiles cross the page corner to corner while the new language fades in under them, and back to English runs from the other corner. `UiLanguageProvider` starts a view transition and mounts `<LanguageMosaic>` for as long as it runs; all movement is in `styles.css`, with opacity and speed as `--mosaic-*` at the top. With reduced motion, or without view transitions, the labels change at once.

The tiles are square on every screen, so the grid overhangs it one way. The fade's mask lies on the same grid, which keeps the two in step.

## The header

On phones the switcher takes the top right, and Resources moves to a second row, with the Admin menu on its left for the editor. It is one row from 32em for a visitor and 52em for the editor. Below 19em, which is mostly enlarged text, everything stacks.

Both menus are a `HeaderMenu`, which has the keyboard and focus behaviour.

## Rejected

- **Always Latin with a hidden gloss.** The rule until now. It solved the problem for screen reader users only.
- **localStorage.** The server can't read it, so a reader who chose Latin would see English flip to Latin on every full page load.
- **Visible English subtitles under the Latin.** Rejected earlier, and still: twice the text on every button.
- **Following the browser's language.** Nobody's browser asks for Latin.
- **A gladiator, columns or a scroll for the switch.** Tried on 2026-12-31 next to the mosaic, on the local branch `prototype/language-switch`. An opaque, spinning mosaic was too loud.
