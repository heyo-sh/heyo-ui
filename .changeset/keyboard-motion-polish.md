---
"@heyo-sh/heyo-ui": minor
---

Keyboard, motion and worst-case-data fixes.

- **Tree** is now a single Tab stop with the file-explorer keys: ↑/↓, → to open
  then step in, ← to close then step out, Home/End, and type-to-jump. Rows carry
  `aria-posinset`/`aria-setsize`, and `aria-selected` only appears when the tree
  has a selection.
- **Calendar** is a single Tab stop (it was ~35) with arrow keys, Home/End,
  Page Up/Down (Shift for a year), paging across months as focus walks off the
  edge. Every day is labelled with its full date, and unavailable days use
  `aria-disabled` so the keyboard doesn't silently skip them.
- **Sheet** slides from its edge again — the transition listed `transform`
  while Tailwind v4 writes the standalone `translate`, so it only faded. Same
  fix for the scale on popups, dialogs and toasts.
- Popups, dialogs, sheets and toasts leave faster than they arrive; popups
  opened from the keyboard or hopped between (`data-instant`) don't animate.
- **Command** palette no longer animates open/close.
- **Tooltip** no longer wraps each tooltip in its own Provider, so an app-level
  `Tooltip.Provider` groups them again (neighbours open instantly).
- **Button** gives a little on press (`scale(0.97)`, 0.99 for `block`, none for
  `link`, inside `ButtonGroup`, or with reduced motion).
- **Tabs** indicator transitions named properties instead of `all`.
- Pulsing status dots stop pulsing under `prefers-reduced-motion`.
- **Avatar** initials are grapheme-aware and skip suffixes ("🦊 Fox" → FO,
  "… Montgomery III" → CM). `AvatarGroup` takes a `size` for its `+N` chip,
  which now compacts large counts (`+1.3K`).
- **FileUpload** truncates names in the middle so the extension and version
  stay visible; `formatBytes` rolls 1023.9 kB over to 1.0 MB and guards NaN.
- **Pagination** page buttons widen for four-digit pages.
- **DataTable** formats its counts (`1,284 of 1,284`) and lets the search box
  shrink on narrow cards.

Design pass:

- **Type scale** carries Inter's dynamic tracking per size (neutral at 12px,
  about −2% at 28px), so large text tightens on its own; headings balance
  their lines.
- **Meter**'s default `neutral` tone drew an empty track (it used a text token
  as a background); **Badge**'s `contrast` dot was invisible for the same
  reason. A new test fails the build on any `*-heyo-*` class that names a
  token missing from its namespace.
- **Toast** deck rebuilt: cards behind the front one take its height and peek
  evenly (a taller toast used to stick out, and the stack painted oldest on
  top); text behind the front card fades; hover bridges the gaps; swipe
  follows the pointer 1:1 and throws the toast off in that direction.
- **Switch** is a pill with a raised knob that reads in both colour modes (the
  dark-mode off knob was a dark hole), and the knob stretches on press.
- **Checkbox / Radio** get a firmer `edge` outline (unchecked boxes nearly
  vanished in dark mode); disabled controls dim once instead of twice.
- **NumberField** steps with full-height − / + buttons instead of two 15px
  chevrons.
- **Slider** dims as a whole when disabled, and its thumb gets a hover/drag
  halo and the raised-knob colour.
- **Tooltip** waits 400ms before the first hover (then instant for its
  neighbours, and keyboard focus never waits) — sweeping a toolbar no longer
  strobes tooltips.
- **Sidebar** toggled with ⌘B snaps instead of animating; a click still
  animates.
- **Command** footer no longer ends on a lonely "to toggle" when there's no
  shortcut.
- **CopyButton** with a label keeps one width when it flips to "Copied", so
  nothing beside it jumps when the tick times out.
- **DataTable** skeletons match the rows and column widths that were on screen
  before a refetch, so nothing shifts when the data lands.
- **Stat** shows a flat delta as `0%` (not "–0%"), says the direction to
  screen readers, and formats the number.
- **FileUpload** truncates names in the true middle, measured to the pixel.
- **AvatarGroup** overlap scales with `size`.
- Native file and date inputs are styled to match.
- `prefers-contrast: more` firms up hairlines, edges and subtle text.
