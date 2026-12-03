# nebula-spaces

Public hub for Riddick's Muse Spaces, in the Nebula TUI aesthetic.

Live site (once Pages is enabled): **https://riddickburke.github.io/nebula-spaces/**
Repo: **https://github.com/riddickburke/nebula-spaces**

## What this is

A one-page, terminal-style hub. One section per Space, plus a Parts Library
of the transposed student parts the Spaces produce.

Current Spaces (see `spaces.json` for the registry):

| Space | Slug | Status |
|---|---|---|
| Sheet Music Transposer | `sheet-music-transposer` | live |
| Mac Mini Desktop | `mac-mini-desktop` | live |

Current parts (see `parts.json`):

| Piece | Transposition | Measures |
|---|---|---|
| Chicken (Pee-Wee Ellis) | Alto in G → Tenor in C (concert Bb) | 19 |
| Funkytown (Lipps Inc., arr. Ralph Ford) | Alto in G → Tenor in C (concert Bb) | 54 |
| Land of 1000 Dances (Kenner & Domino, arr. Tom Wallace) | Alto in G → Tenor in C, single-line (concert Bb) | 55 |

## What this is NOT

The Spaces themselves are **not hosted here**. They run in Muse, which has
no public URL for them. Each section has an "Open in Muse" button that is a
placeholder (`href="#"`, `data-space="<slug>"`) — it tells the visitor to
open the Space from the Muse sidebar. No Muse URL is invented anywhere in
this repo.

What *is* hosted here: the catalogue (`spaces.json`), the parts index
(`parts.json`), and the actual output files in `parts/` (printable staff
PDFs + MusicXML for MuseScore).

## Aesthetic

Nebula TUI style, exactly as in the Nebula Suite:

- Dark terminal look, JetBrains Mono for UI text, VT323 for display headers
  (Google Fonts, monospace fallbacks)
- Default theme: plain dark (`#0d0d0d` background, green/amber terminal
  accents, low-contrast grey text)
- Theme switcher in the header: Default Dark, Gruvbox, Catppuccin (Mocha),
  Nord, Dracula, Rose Pine, Monokai. Switching changes CSS variables live
  and persists in `localStorage` (`nebula-theme`).
- TUI chrome: box borders around panels, a top status bar
  (`riddick@nebula`, live clock, theme name), `$` prompt styling, blinking
  cursor, keyboard hints `[1]`–`[5]` to jump to sections. No gradients,
  no rounded bubbly cards.

## How it stays updated

The page is data-driven — no section is hard-coded in `index.html`:

- `spaces.json` drives the Space sections. `app.js` fetches it on load and
  renders one panel per entry.
- `parts.json` drives the Parts Library table the same way.

### Adding a new Space

1. Add one object to the `spaces` array in `spaces.json`:
   ```json
   {
     "slug": "my-new-space",
     "name": "My New Space",
     "description": "One-line summary.",
     "long_description": "A paragraph for the section body.",
     "features": ["thing it does", "another thing"],
     "status": "live",
     "muse_link": "#",
     "tags": ["tag"],
     "updated": "2026-12-03"
   }
   ```
   Keep `muse_link` as `"#"` — Muse Spaces have no public URL.
2. If the Space produces downloadable files, put them in `parts/` and add
   entries to `parts.json` (see the existing entries for the field list;
   `original_pdf` / `original_musicxml` record the source filenames when
   files were renamed on the way in).
3. Bump the `updated` date in `spaces.json`, `parts.json`, and the footer
   in `index.html`.
4. Push to `main`. GitHub Pages rebuilds automatically — no build step.

### Changing a Space

Edit its entry in `spaces.json` (description, features, status) and push.
The section updates on the next Pages build. If a Space is renamed or
removed, delete its entry; its section disappears.

## Files

```
index.html      page shell: status bar, header, nav, theme switcher,
                empty #spaces container, Parts Library table, About, footer
styles.css      all styling + all seven themes as CSS variables
app.js          theme switcher + clock + keyboard shortcuts +
                fetch spaces.json / parts.json and render them
spaces.json     registry of Spaces (drives the Space sections)
parts.json      index of transposed parts (drives the Parts Library)
parts/          downloadable PDFs + MusicXML, clean filenames
README.md       this file
.nojekyll       empty — tells GitHub Pages to serve files as-is
```

## Local preview

Because `app.js` uses `fetch()` for the JSON files, open the site over
HTTP, not `file://` (browsers block `fetch` from `file://`):

```sh
cd nebula-spaces && python3 -m http.server 8000
# then open http://localhost:8000
```

## GitHub Pages setup

Repo: `riddickburke/nebula-spaces`, public, branch `main`.
Settings → Pages → Build and deployment → Source: **Deploy from a branch**,
Branch: `main`, folder `/ (root)`. The `.nojekyll` file means Jekyll is
skipped and files are served as-is.
