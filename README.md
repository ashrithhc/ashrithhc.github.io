# ashrithhc.github.io

Personal portfolio: a one-page site on GitHub Pages. Sections: welcome and engagement options, services, how a project runs, recent work, about, a 30-second résumé with a transit-map career line, and contact. A crew of seven [companion-kit](https://github.com/ashrithhc/companion-kit) avatars shares the page, each with one job (see **The page crew** below).

Plain HTML, CSS and JavaScript for the site shell. The companion is a vendored browser bundle of `@ashrithhc/companion-react` (React + kit). Day-to-day copy edits need no build step.

## Layout

| Path | What it holds |
|---|---|
| `index.html` | Page shell and section markup |
| `assets/css/site.css` | Site styles (+ companion host theme tokens) |
| `assets/js/app.js` | Renders every section from the JSON, plus the map and the contact form |
| `assets/vendor/companion/` | Vendored companion CSS + IIFE bundle |
| `scripts/companion-mount.jsx` | Source entry for the companion bundle: the crew, its jobs and the stage director |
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
- `crew`: the footer legend for the page crew (`id` must match a crew member in `scripts/companion-mount.jsx`).

Any link with `data-topic="<id>"` in `index.html` also pre-selects a topic.

**Change a career stop.** Edit `data/site.json` → `career`. Stations are drawn in array order, and the résumé list shows them newest first. The map shows career stops only (no project branch).

## The page crew

| Companion | Job | Driven by |
|---|---|---|
| Spider | Page guide (kit corner rails) | Ask-bar menu that follows the section in view; an unmatched question becomes a contact-form draft. One hint bubble per session. |
| Dragon | Page patrol | Nests in the header, ambient-roams section rails page-wide; breathes fire / roars / signature on section entry and hire hover; roars when a message is sent. Hidden under 760 px, where the nav wraps. |
| Hummingbird | Hero scout | Perches on each process step and darts to the one you hover. |
| Butterfly | Services | Perches on each service card and flutters to the one you hover. Its menu lists the services. |
| Peacock | Showcase | Perches on project cards and about; fans over a hovered card. Its menu lists the projects. |
| Cobra | Career map | Slithers to the role picked on the transit map. Its menu lists the stops. |
| Bob | Contact desk | Types while you type, nods at topic changes, shrugs at errors, works the send and thumbs-up when it lands. |

How it fits together:
- `app.js` knows nothing about the crew. It renders a `cp-rail cp-rail-card` pad inside each step, service, project and job, then fires DOM events: `site:ready`, `site:station`, `site:topic`, `site:contact` (`invalid` / `sending` with a promise / `sent` / `failed` / `mailto`). It also listens for `site:draft` (`{ topic, message }`).
- The crew mounts after `site:ready`, so card perches exist. Each companion has its own prefs key and controller.
- **Stage director:** a section helper is `lively` (wanders its perches) only while its section is on screen and `calm` (rests at home) otherwise. Reduced motion keeps everyone still.
- Section helpers sit under the sticky header (z 25); the guide and dragon sit above it but below kit menus. Only crew visibility is persisted; motion is per-page. The footer legend (`crew` in `site.json`) calls each member up, and one button hides or shows the whole crew.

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
