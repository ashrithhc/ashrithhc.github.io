# ashrithhc.github.io

Personal portfolio: a one-page site on GitHub Pages. It has a career map drawn like a transit map, current projects, a short blog (the Dispatch), a live GitHub summary and a contact form.

Plain HTML, CSS and JavaScript. No build step and no framework.

## Layout

| Path | What it holds |
|---|---|
| `index.html` | Page shell and section markup |
| `assets/css/site.css` | All styles |
| `assets/js/app.js` | Renders the data, map, Dispatch, GitHub stats, contact form and `#post/<slug>` routing |
| `data/site.json` | Profile, summary, career stations, skills, contact links, Formspree id |
| `data/projects.json` | `now` (current projects, pink line) and `early` (old public repos, green line) |
| `posts/index.json` | List of blog posts |
| `posts/<slug>.md` | One Markdown file per post |

## Preview locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

The page loads its JSON and Markdown with `fetch`, so opening `index.html` directly as a file won't work. Serve the folder over HTTP.

## Updating

**Add or change a project.** Edit `data/projects.json` → `now`:

```json
{ "id": "newthing", "name": "NewThing", "repo": "NewThing", "private": true,
  "status": "Active", "started": "2026-12", "stack": ["Go"],
  "blurb": "One or two sentences.", "featured": true, "post": "optional-post-slug" }
```

- `status` can be anything. `Active` gets the pink chip.
- `featured: true` puts it on the pink line of the hero map. Keep it to about four.
- `private: false` turns the repo name into a link to GitHub.
- `post` links the project card and map station to a Dispatch article.

**Write a post.**
1. Add `posts/my-slug.md` (plain Markdown, with no front matter and no title heading).
2. Add an entry at the top of `posts/index.json`:
   `{ "slug": "my-slug", "title": "...", "kicker": "Project name", "date": "2026-12-05", "dek": "One-line summary." }`

The newest post becomes the lead story. Its URL is `https://ashrithhc.github.io/#post/my-slug`.

**Change a career stop.** Edit `data/site.json` → `career`. Stations are drawn in array order. The station with `id: "google"` is where the green line joins, and the last station is where the pink line starts.

**Contact settings** (`data/site.json` → `links` / `formspreeId`):
- `formspreeId`: create a free form at formspree.io and paste the id (the part after `/f/`). While it's empty, the form opens the visitor's email app instead.
- `discord.userId` (a numeric id: in Discord, turn on Developer Mode, then right-click yourself and choose Copy User ID) links to your profile. `discord.username` alone shows a copy button. Leave both empty to hide Discord.
- The email address is stored reversed and only shown after a click, which keeps simple scrapers away.

## Deploy

GitHub Pages: **Settings → Pages → Deploy from a branch**, then pick the branch and `/ (root)`. The `.nojekyll` file tells Pages to serve the files exactly as they are.
