# ashrithhc.github.io

Personal site: one page on GitHub Pages. An illustrated wooden shelf holds six things; pick one up to read about it. A lamp cord switches to evening light, and a fill-in-the-blanks letter at the bottom is the contact form.

Plain HTML, CSS and JavaScript, no build step. **Bob**, from [companion-kit](https://github.com/ashrithhc/companion-kit), stands in the bottom-right corner and gives a short overview of the page when clicked.

## Layout

| Path | What it holds |
|---|---|
| `index.html` | Page shell and the letter |
| `data/site.json` | The words: opening line, shelf, letter topics, links, Formspree id |
| `assets/js/app.js` | Renders the shelf and notes, lamp, letter |
| `assets/js/art.js` | SVG drawings for the things on the shelf |
| `assets/css/site.css` | Styles, including `.night` |
| `assets/img/bob.svg` | Still of Bob: favicon and the letter's stamp |
| `scripts/companion-mount.jsx` | Source for Bob, including his overview text |
| `scripts/rebuild-companion.sh` | Rebuilds `assets/vendor/companion/` from `~/workspace/companion-kit` |

## Preview locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

The page loads its JSON with `fetch`, so opening `index.html` directly as a file won't work.

## Updating

**Change the words.** Edit `data/site.json`. `hello` is the opening line.

**Change the shelf.** Each entry in `shelf` is one thing:

```json
{ "id": "newthing", "art": "box", "label": "NewThing",
  "title": "What the note says in large type.",
  "body": ["One string per paragraph."],
  "links": [{ "label": "Read the code", "href": "https://…" },
            { "label": "Ask me about it", "topic": "hello", "message": "Opening words of the letter." }] }
```

- `art` names a drawing in `art.js` (an unknown name falls back to the box).
- A link has either an `href` or a `topic`, which must match an id in `topics`. `message` is optional. It can replace another link's `message`, never a visitor's own words.
- `/#<id>` opens the page with that thing picked up.
- The shelf is laid out for six things. With a different number, change the column count in `.shelf`.
- Link only to public repos: Nyaya, ParrotMail and BobsConsole are private, so visitors get a 404.

**Change Bob.** Edit `scripts/companion-mount.jsx`, then run `./scripts/rebuild-companion.sh` (`COMPANION_KIT=/path` if the kit lives elsewhere).

**Contact settings** (`data/site.json`):
- `formspreeId`: create a free form at formspree.io and paste the id (the part after `/f/`). While it's empty, the letter opens in the visitor's email app instead.
- `links.discord`: a numeric `userId` links to your profile, `username` alone shows as text. Leave both empty to hide it.
- The email address is stored reversed and shown only after a click, which keeps simple scrapers away.

An unsent letter is kept in the visitor's own browser (`localStorage`) and cleared once Formspree confirms it was sent.

## Deploy

GitHub Pages: **Settings → Pages → Deploy from a branch**, then pick the branch and `/ (root)`. The `.nojekyll` file tells Pages to serve the files exactly as they are.
