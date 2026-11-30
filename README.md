# ashrithhc.github.io

Personal portfolio: a one-page site on GitHub Pages. It's aimed at three readers: people who want something built (freelance), potential partners, and recruiters or hiring managers. Sections: hero pitch, services, how a project runs, recent work, about, a 30-second résumé with a transit-map career line, and contact.

Plain HTML, CSS and JavaScript. No build step and no framework.

## Layout

| Path | What it holds |
|---|---|
| `index.html` | Page shell and section markup |
| `assets/css/site.css` | All styles |
| `assets/js/app.js` | Renders every section from the JSON, plus the map and the contact form |
| `data/site.json` | All page copy: hero, audiences, services, process, about, interests, contact topics, career, skills, education, links, Formspree id |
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

**Change the copy.** Every sentence on the page lives in `data/site.json`:
- `hero`: the headline, the intro paragraph and the "Previously at" list.
- `audiences`: the three cards beside the hero. A `topic` makes the link pre-select that option in the contact form.
- `services` and `process`: the "What I can build for you" cards and the four steps of "How a project runs".
- `about` (one string per paragraph) and `interests`.
- `topics`: the "What's on your mind?" options, and the message placeholder shown for each.

Any link with `data-topic="<id>"` in `index.html` also pre-selects a topic.

**Change a career stop.** Edit `data/site.json` → `career`. Stations are drawn in array order, and the résumé list shows them newest first. The last station is where the pink line starts. An active project whose `id` matches a career station (like `nyaya`) appears only once, on the career line.

**Contact settings** (`data/site.json` → `links` / `formspreeId`):
- `formspreeId`: create a free form at formspree.io and paste the id (the part after `/f/`). While it's empty, the form opens the visitor's email app instead.
- `discord.userId` (a numeric id: in Discord, turn on Developer Mode, then right-click yourself and choose Copy User ID) links to your profile. `discord.username` alone shows a copy button. Leave both empty to hide Discord.
- The email address is stored reversed and only shown after a click, which keeps simple scrapers away.

## Deploy

GitHub Pages: **Settings → Pages → Deploy from a branch**, then pick the branch and `/ (root)`. The `.nojekyll` file tells Pages to serve the files exactly as they are.
