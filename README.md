# Laser Analytics Group website

Static website built with [Eleventy](https://www.11ty.dev/). Every push to `main` rebuilds the site and publishes it with GitHub Pages (see `.github/workflows/pages.yml`).

## Where things live
- `src/_data/site.json`: navigation, address, contact email, and `noindex` (true keeps the draft out of search engines; set to false at launch)
- `src/_data/home.json`: Home page text, banner and gallery
- `src/_data/research.json`: Research page scales, projects and themes
- `src/_data/facilities.json`: Facilities page methods table and lab tour
- `src/news/`: one Markdown file per news story (`YYYY-MM-DD-short-name.md`)
- `src/assets/`: images, videos, CSS, JS. Media files are named `page-subject.ext`
- `src/_redirects`: old-URL to new-URL map for the final host

## Project plan and status
See **[docs/PROJECT-PLAN.md](docs/PROJECT-PLAN.md)** (dated; tick items as they are done).

## Editing
See **[EDITING.md](EDITING.md)** for the editors' guide (access, news, people, version control).

- Small text changes and news stories can be edited directly on github.com (pencil icon), then "Commit changes". The site updates about a minute later.
- For bigger changes, work on a local copy:

      npm install
      npx @11ty/eleventy --serve   # live preview at http://localhost:8080

## Offline preview
`python3 tools/make-offline.py` (after a build) writes `preview-site/`, a copy you can open by double-clicking `preview-site/index.html`.

## Tools
- `tools/make-offline.py`: offline preview copy with relative links
- `tools/make-photo-banner.py`: builds the Home page photo banner (slow zoom and crossfade) from source photos
