# ashrithhc.github.io

Personal portfolio: a one-page site on GitHub Pages. Sections: welcome and engagement options, services, how a project runs, recent work, about, a 30-second résumé with a transit-map career line, and contact. One [companion-kit](https://github.com/ashrithhc/companion-kit) avatar — **Bob** in the **ash** look — runs the contact desk.

Plain HTML, CSS and JavaScript for the site shell. The companion is a vendored browser bundle of `@ashrithhc/companion-react` (React + kit). Day-to-day copy edits need no build step.

## Companion kit demo / docs (`site/`)

The kit’s showcase and docs live in that repo’s [`site/`](https://github.com/ashrithhc/companion-kit/tree/main/site) package (Vite app).

| Link | What it is |
|---|---|
| [github.com/ashrithhc/companion-kit/tree/main/site](https://github.com/ashrithhc/companion-kit/tree/main/site) | Source for the demo/docs pages (openable when you have repo access) |
| [ashrithhc.github.io/companion-kit](https://ashrithhc.github.io/companion-kit/) | Intended public GitHub Pages URL for `site/` (Vite `base: '/companion-kit/'`; deploy via `.github/workflows/pages.yml` on `main`) |

As of this note the companion-kit repo is private and Pages is not enabled yet (`has_pages: false`), so the Pages URL may 404 until Settings → Pages → Source: GitHub Actions is turned on and a deploy runs. Prefer the `site/` tree link until then; local preview in the kit checkout: `npm run build:site` then `npm run preview -w companion-kit-site`.

## Layout

| Path | What it holds |
|---|---|
| `index.html` | Page shell and section markup |
| `assets/css/site.css` | Site styles (+ companion host theme tokens) |
| `assets/js/app.js` | Renders every section from the JSON, plus the map and the contact form |
| `assets/vendor/companion/` | Vendored companion CSS + IIFE bundle |
| `scripts/companion-mount.jsx` | Source entry for the companion bundle: Ash-look Bob at the contact desk |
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

## The companion (Bob)

Ash-look Bob sits on the contact desk (`#rail-desk`, with a visit to `#rail-links`). He types while you type, nods at topic changes, shrugs at errors, works the send, and thumbs-up when it lands. Footer copy links to companion-kit and its `site/` demo; a button hides or shows him.

How it fits together:
- `app.js` knows nothing about the companion. It fires DOM events: `site:ready`, `site:station`, `site:topic`, `site:contact` (`invalid` / `sending` with a promise / `sent` / `failed` / `mailto`). It also listens for `site:draft` (`{ topic, message }`).
- The companion mounts after `site:ready`. Only visibility is persisted; motion stays lively (kit still forces `still` under reduced motion).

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
