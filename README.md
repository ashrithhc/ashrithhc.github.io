# ashrithhc.github.io

Personal portfolio: a one-page site on GitHub Pages. It has a career map drawn like a transit map, the projects that are active right now, and a contact form.

Plain HTML, CSS and JavaScript. No build step and no framework.

## Layout

| Path | What it holds |
|---|---|
| `index.html` | Page shell and section markup |
| `assets/css/site.css` | All styles |
| `assets/js/app.js` | Renders the data, map, project cards and contact form |
| `data/site.json` | Profile, summary, career stations, contact links, Formspree id |
| `data/projects.json` | `now`: every project. Only those with status `Active` are shown |

## Preview locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

The page loads its JSON with `fetch`, so opening `index.html` directly as a file won't work. Serve the folder over HTTP.

## Updating

**Add or change a project.** Edit `data/projects.json` → `now`:

```json
{ "id": "newthing", "name": "NewThing", "repo": "NewThing", "private": true,
  "status": "Active", "started": "2026-12", "stack": ["Go"],
  "blurb": "One or two sentences." }
```

- Only projects with `"status": "Active"` appear, both as cards and as stations on the pink line of the map. Change the status to anything else (`Paused`, `Shipped`…) to hide a project without deleting it.
- `private: false` turns the repo name into a link to GitHub.

**Change a career stop.** Edit `data/site.json` → `career`. Stations are drawn in array order. The last station is where the pink line starts. An active project whose `id` matches a career station (like `nyaya`) appears only once, on the career line.

**Contact settings** (`data/site.json` → `links` / `formspreeId`):
- `formspreeId`: create a free form at formspree.io and paste the id (the part after `/f/`). While it's empty, the form opens the visitor's email app instead.
- `discord.userId` (a numeric id: in Discord, turn on Developer Mode, then right-click yourself and choose Copy User ID) links to your profile. `discord.username` alone shows a copy button. Leave both empty to hide Discord.
- The email address is stored reversed and only shown after a click, which keeps simple scrapers away.

## Deploy

GitHub Pages: **Settings → Pages → Deploy from a branch**, then pick the branch and `/ (root)`. The `.nojekyll` file tells Pages to serve the files exactly as they are.
