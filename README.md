# Laser Analytics Group website

Static website built with [Eleventy](https://www.11ty.dev/). Every push to `main` rebuilds the site and publishes it with GitHub Pages (see `.github/workflows/pages.yml`).

## Where things live
- `src/_data/site.json`: navigation, address, contact email, and `noindex` (true keeps the site out of search engines; set to false to launch on Google)
- `src/_data/home.json`: Home page text, banner and gallery
- `src/_data/research.json`: Research page scales, projects and themes
- `src/_data/facilities.json`: Technology page (methods, teams, lab tour)
- `src/_data/people.json`: People, collaborators and alumni
- `src/_data/publications.json`: all papers and preprints (`tags` set by hand; `pubtopics.json` lists the topics)
- `src/_data/software.json`: Open software page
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

## Tools
- `tools/make-photo-banner.py`: builds the Home page photo banner (slow zoom and crossfade) from source photos
- `tools/make-contact-banner.py`: the same for the shared Contact and News banners
- `tools/make-people-banner.py`: the People page banner
- `tools/fetch-dois.py`, `tools/tag-publications.py`: keep publications up to date
- Smaller copies of card images live in `src/assets/images/thumbs/` (same path); the `thumb` filter uses them when present
- `docs/brand-originals/`: the original logo files (not published)
