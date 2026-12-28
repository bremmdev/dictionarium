# Resources menu and hubs

Decided 2026-12-16, after the menu outgrew a phone screen at eight links. Terms are in `GLOSSARY.md` under *Resources*.

Every resource is listed once, in `RESOURCE_GROUPS` (`src/components/resources.ts`). The menu and the hubs both read it, so they can't disagree on order or wording.

## The rules

- **Three groups, in this order:** Grammar, Practice, Reading. Every resource belongs to exactly one. Its URL sits under the group's path (`/grammar/numbers`, `/practice/word-list`, `/reading/proverbs`).
- **The menu shows at most 8 resource links** (`MENU_BUDGET`). Hub rows don't count towards that. The rough split is 4 for Grammar and 2 each for Practice and Reading; the total is what's enforced.
- **The editor chooses what is featured** (`featured: true`). The order is the array order, never popularity, so an item never moves on someone who knows where it is. `view_events` can inform the choice, not make it.
- **A group gets a hub when it has more resources than the menu shows.** Until then the menu lists them all and the group's bare path is a 404. Only Grammar has a hub (`/grammar`).
- **The hub lists every resource in its group**, in the same order. A cross-reference to another group's resource goes in the page text, not on the hub.
- **The hub row is the last row of its group** and looks like the other rows: *All grammar topics*, "5 topics, including ones not shown here", with the count taken from the list.
- **Every link name makes sense on its own and is unique in the panel.** Screen reader users browse the panel's links as a list without the headings, so it's "Conjugation practice", not "Conjugations" under Practice.
- **Descriptions stay on phones.** They are what makes an item findable. Keep the panel short by featuring fewer items, not by shrinking the rows.

`src/components/resources.test.ts` checks the budget, that a hubless group features everything, that a hub group hides something (or its row would mislead), unique link names, and the URL prefix.

## Adding a resource

1. Add it to its group in `RESOURCE_GROUPS`, at the position it should have. Its route goes under the group's folder.
2. If the group has a hub, feature it only by unfeaturing another.
3. If the group has no hub and is already at its share, either feature something else less, or build the group's hub at `/<group>` (copy `src/routes/grammar/index.tsx`), give the group its `hub`, and unfeature at least one resource.

## Beside it in the header

The Admin menu and the switcher for the UI language, laid out in [ui-language.md](./ui-language.md#the-header). The Admin menu shares this menu's behaviour (`HeaderMenu`) but not its budget.

## Rejected

- **A scrolling panel.** A capped height hides what's below it with no sign that more is there. At 200–400% zoom it shrinks to one or two rows, and swipes run on into the page behind it.
- **"More" as a group.** It collected whatever didn't fit, so items couldn't be found by reasoning about what they are.
- **Redirects from the old URLs** (`/numbers`, `/proverbs`, `/word-list`, `/grammar/conjugations/practice`). The site had no real visitors when they moved.
