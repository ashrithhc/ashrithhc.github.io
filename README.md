# ashrithhc.github.io

Personal portfolio: a one-page site on GitHub Pages. Sections: welcome and engagement options, services, how a project runs, recent work, about, a 30-second résumé with a transit-map career line, and contact. A multi-avatar cast from [companion-kit](https://github.com/ashrithhc/companion-kit) shares the page: spider (corner guide), dragon (header sentinel), hummingbird (hero), butterfly (services), peacock (work), and cobra/snake (résumé map).

Plain HTML, CSS and JavaScript for the site shell. The companion is a vendored browser bundle of `@ashrithhc/companion-react` (React + kit). Day-to-day copy edits need no build step.

## Layout

| Path | What it holds |
|---|---|
| `index.html` | Page shell and section markup |
| `assets/css/site.css` | Site styles (+ companion host theme tokens) |
| `assets/js/app.js` | Renders every section from the JSON, plus the map and the contact form |
| `assets/vendor/companion/` | Vendored companion CSS + IIFE bundle |
| `scripts/companion-mount.jsx` | Source entry for the companion bundle |
| `scripts/rebuild-companion.sh` | Rebuilds the vendor bundle from `~/workspace/companion-kit` |
| `data/site.json` | Page copy: hero, engagements, services, process, about, interests, topics, career, skills, education, links, Formspree id |
| `data/projects.json` | `now`: projects shown in Recent work |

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

- Only projects with `"status": "Active"` appear as cards. Each card links to that repo’s GitHub page (README).
- Change the status to anything else (`Paused`, `Shipped`…) to hide a project without deleting it.

**Change the copy.** Every sentence on the page lives in `data/site.json`:
- `hero`: `welcome`, `overview`, `headline`, `lead`, and the "Previously at" list.
- `engagements`: ways to work together. `channel` is `email` (mailto), `linkedin`, `contact` (in-page), or omit and use `href`. Optional `topic` pre-fills a mailto subject or the contact form.
- `services` and `process`: the "What I can build for you" cards and the four steps of "How a project runs".
- `about` (one string per paragraph) and `interests`.
- `topics`: the "What's on your mind?" options, and the message placeholder shown for each.

Any link with `data-topic="<id>"` in `index.html` also pre-selects a topic.

**Change a career stop.** Edit `data/site.json` → `career`. Stations are drawn in array order, and the résumé list shows them newest first. The map shows career stops only (no project branch).

**Rebuild the companion** (when companion-kit changes):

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
