# ashrithhc.github.io

Personal site: a one-page site on GitHub Pages with a library/garage look (paper, pegboard, shelf planks, index cards). Four shelves: About, Freelance, Workbench (current projects) and Contact. One [companion-kit](https://github.com/ashrithhc/companion-kit) avatar, **Bob** in the **ash** look, keeps the shelves.

Plain HTML, CSS and JavaScript for the site shell. The companion is a vendored browser bundle of `@ashrithhc/companion-react` (React + kit). Copy edits need no build step.

## companion-kit links

| Link | What it is |
|---|---|
| [ashrithhc.github.io/companion-kit/demo/](https://ashrithhc.github.io/companion-kit/demo/) | Live demo of the companion cast (linked from the footer, the Workbench entry and Bob's menu) |
| [github.com/ashrithhc/companion-kit](https://github.com/ashrithhc/companion-kit#readme) | Repo README and docs |
| [ashrithhc.github.io/companion-kit](https://ashrithhc.github.io/companion-kit/) | Docs site root |

The `/demo/` path comes from the kit's dual Pages layout (docs at the root, cast at `/demo`). It 404s until that change is merged to the kit's `main` and Pages redeploys.

## Layout

| Path | What it holds |
|---|---|
| `index.html` | Page shell and section markup |
| `assets/css/site.css` | Site styles (+ companion host theme tokens) |
| `assets/js/app.js` | Renders every section from the JSON, plus the contact form |
| `assets/vendor/companion/` | Vendored companion CSS + IIFE bundle |
| `scripts/companion-mount.jsx` | Source entry for the companion bundle: Bob, the shelf keeper |
| `scripts/rebuild-companion.sh` | Rebuilds the vendor bundle from `~/workspace/companion-kit` |
| `data/site.json` | Page copy: hero, about, interests, freelance options and toolbox, topics, links, Formspree id |
| `data/projects.json` | `now`: projects shown on the Workbench |

## Preview locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

The page loads its JSON with `fetch`, so opening `index.html` directly as a file won't work. Serve the folder over HTTP.

## Updating

**Add or change a project.** Edit `data/projects.json` → `now`:

```json
{ "id": "newthing", "name": "NewThing", "repo": "NewThing",
  "status": "Active", "started": "2026-12", "stack": ["Go"],
  "blurb": "One or two sentences." }
```

- Only projects with `"status": "Active"` appear. Each links to its GitHub repo; add `"demo": "<url>"` for a live-demo link too.
- Change the status to anything else (`Paused`, `Shipped`…) to hide a project without deleting it.

**Change the copy.** Every sentence on the page lives in `data/site.json`:
- `hero`: `headline` and `lead`.
- `about` (one string per paragraph) and `interests` ("On the shelf").
- `freelance`: `intro`, the three `options` (each `topic` must match a `topics` id) and the `tools` chips.
- `topics`: the contact form's topic chips, and the message placeholder shown for each.

Any link with `data-topic="<id>"` in `index.html` also pre-selects a topic.

## The companion (Bob)

Bob is the shelf keeper and primary guided navigator (the top header keeps only quiet section links for no-JS / a11y). His home is the About plank (`#rail-about`); he visits the Freelance and Workbench planks and the contact desk (`#rail-desk`). Click him or press ⌘/Ctrl+Shift+M for his menu:

- **Ask bar (command palette)**: type keywords to filter jumps, tour, parade, draft, copy email, or kit links. Unmatched text becomes a contact draft (no model).
- **Show me around**: stage-director shelf tour — he walks each plank and says what it holds.
- **Signature parade**: he visits every shelf and plays his signature (thumbs up).
- **Show-me stops**: About / Freelance / Workbench / Contact portal to the plank, point, and bubble one line.
- **Freelance options**: each one picks the topic and drafts opening lines (only into an empty message box).
- **Elsewhere**: LinkedIn, GitHub, companion-kit demo and docs.

He also types while you type, nods at topics, shrugs at errors, works the send and gives a thumbs-up when it lands. "Ask about this" on a card walks him to the desk with a tip. Kit memory recalls the last place picked from his menu, and he points out an unsent draft on return.

How it fits together:
- `app.js` knows nothing about the companion. It fires DOM events: `site:ready`, `site:topic` (`{ id, from }`), `site:contact` (`invalid` / `sending` with a promise / `sent` / `failed` / `mailto`). It listens for `site:draft` (`{ topic, message }`).
- `app.js` keeps an unsent draft in localStorage (`ashrithhc.github.io.draft`) and clears it after sending.
- Only Bob's visibility is persisted; motion stays lively (the kit still forces `still` under reduced motion).

**Rebuild the companion** (when companion-kit or `scripts/companion-mount.jsx` changes):

```bash
./scripts/rebuild-companion.sh
# or: COMPANION_KIT=/path/to/companion-kit ./scripts/rebuild-companion.sh
```

**Contact settings** (`data/site.json` → `links` / `formspreeId`):
- `formspreeId`: create a free form at formspree.io and paste the id (the part after `/f/`). While it's empty, the form opens the visitor's email app instead.
- `discord.userId` (a numeric id: in Discord, turn on Developer Mode, then right-click yourself and choose Copy User ID) links to your profile. `discord.username` alone shows a copy button. Leave both empty to hide Discord.
- The email address is stored reversed and only shown after a click, which keeps simple scrapers away.

## Deploy

GitHub Pages: **Settings → Pages → Deploy from a branch**, then pick the branch and `/ (root)`. The `.nojekyll` file tells Pages to serve the files exactly as they are.
