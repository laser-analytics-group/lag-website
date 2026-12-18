# LAG website: project plan and status

**Last updated: 18 December 2026** · Owner: Clemens Kaminski · Maintained with Claude

This file is the master copy of the plan. Because it lives in the repository, every
change to it is recorded: click **History** above to see earlier versions and who changed what.
When something is done, tick it (`[x]`) and update the date above.

Site: https://www.kaminskilab.org/ (version 4 since 12 December 2026; still hidden from search engines until launch)
Editors' guide: [EDITING.md](../EDITING.md)

---

## 0. Version 4 is live (12 December 2026)

Clemens chose version 4. Since 12 December 2026 it is the only version online, at
https://www.kaminskilab.org/ (branch `main`, merged from `version-4`). The preview addresses
/v2/, /v3/ and /v4/ are gone; old /v4/ links are forwarded to the same page at the root by the
site's 404 page. Pages still carry `noindex`, so search engines ignore the site until we switch
that off as a separate launch step.

The earlier versions are kept as branches, so any of them can be looked at or restored:

| Version | Branch | What it is |
| --- | --- | --- |
| 1 | `version-1` | First draft |
| 2 | `version-2` | Merge of the first draft with the team's ideas |
| 3 | `version-3` | Single scrolling Home in six sections |
| 4 | `version-4` | Version 3 with the colleagues' feedback applied (now live on `main`) |

**Version 4 changes (colleagues' comments on version 3, 11 Dec 2026):**
- [x] Menu opens the full pages; the scrolling Home stays as the overview. Logo always goes to the top of Home.
- [x] "← All news" link at the top of every news story.
- [x] Classic software: one link to the downloads instead of a link on every item.
- [x] Research projects: "Read the story" is a small text link, shown only where a story exists; "Pick a topic" filter removed.
- [x] Dark look on every page and section, whatever the visitor's light/dark setting.
- [x] Footer in the site's dark and teal palette instead of navy.
- [x] Home Publications: topic chips that open the filtered list; search hints now FLIM, amyloid, neuron.
- [x] Publications: search help cut to one line.
- [x] Accessibility statement (University of Cambridge template wording) and privacy notice written; footer links kept.
- [x] Line break after "How does life work?" on wide screens.
- [x] The scales slideshow is now the same on Home and Research; movies play on both, and show play controls if a browser blocks autoplay.
- [x] People: one "Join us" box, at the end of the page.
- [x] Later on 11 Dec, from Clemens's review: scale buttons with sizes; shorter scale texts; Research method labels no longer links; member photos, collaborators and partner photo on People; Technology rebuilt as "Methods we develop" with team faces, plus "Technologies in our lab"; Work with us linked from Technology, People, Contact and the footer; slim image banners on every page.
- [ ] Compare the slim Home draft (/v4/home-slim/) with the current v4 Home and pick one (Clemens).
- [ ] Review the accessibility statement and privacy notice (Clemens), then re-test before launch.

## 1. Where we are

Every page of the new site is built and published as a draft.

- **Pages done:** Home, Research, Facilities, People, Publications (all 276 papers, searchable by topic),
  Join us, Work with us, News and outreach (3 stories, seminar series), Software, Visit the lab.
  Accessibility and Privacy are still placeholders.
- **Code and history:** GitHub organisation `laser-analytics-group`, repository `lag-website`.
  This is the master copy. The LAG_WWW folder on Clemens's iMac is an old copy and is no longer updated.
- **Hosting for now:** GitHub Pages, free, rebuilt automatically about a minute after every change.
  For launch we recommend Cloudflare Pages (see section 4), because it serves the old-URL redirects
  and gives a preview of every proposed change.
- **Branding:** the group's own logo (Laser Analytics, Kaminski Group) in the header; no University crest.
- **Changes from the original plan (27 to 30 Nov 2026):** static site instead of the University CMS;
  GitHub Pages for the draft; the lab tour film is on the site itself; publications come from
  Clemens's CV for now (ORCID and Crossref later).

## 2. Appraisal of the draft site (30 November 2026)

The draft is close to launch quality. What remains is mostly missing photos, facts to confirm,
and launch housekeeping. Claude checked all 15 pages with an automated accessibility scan
(WCAG 2.2 AA, light and dark mode), a link check and a page-weight check.

**Strengths.** Real microscopy movies and images on every main page; one consistent design that
works on phones and in dark mode; plain, personal writing; all 276 publications searchable;
no tracking cookies and no third-party fonts; no broken internal links.

**Fixed during the appraisal.**
- Colour contrast of buttons and the selected Research tab in dark mode.
- Footer links enlarged to the 24-pixel minimum touch target.
- Page landmarks and heading order.
- Inline movies only play when on screen (none for people who ask for reduced motion):
  Research page 22 MB to 3 MB on first load, Home 9 MB to 5 MB.
- Every page has its own description and a sharing preview image.
- Style sheets get a new address on every update, so browsers never show an old design.
- CamBridgeSens removed (no longer active).

**Still to do, page by page.**

| Page | What is missing or needs checking | Who |
| --- | --- | --- |
| Home | Consent from the people in the banner photos (one wears a name badge) | Clemens |
| Research | Confirm what the Alzheimer's image shows (file name says alpha-synuclein vesicles) and what the magenta network in the lysosome movie is | Clemens |
| Facilities | Correct the methods table; contact and booking route per instrument; CEB communications to approve the Laser Lab film | Web postdoc, CEB comms |
| People | Photos for everyone except Clemens, and of Gabi; decide whether personal emails stay public | Each member, Clemens |
| Publications | Direct DOI links instead of Google Scholar searches; check topic tags; mark highlight papers | Web postdoc, Claude |
| Join us | Confirm Edward Ward and Karen Scrivener as contacts; vacancies when there are any | Clemens |
| Work with us | Confirm we may name GSK, Rolls-Royce and Thorlabs | Clemens |
| News and outreach | Real outreach examples and photos | Outreach volunteers |
| Software | Classic downloads still link to the old site: copy the files into the repository; code links for recent tools | Tool authors |
| Visit the lab | Check the map pin and the bus tip | Clemens |
| Accessibility, Privacy | Real statements before launch | Claude drafts, Clemens approves |
| Whole site | "Page not found" page; manual keyboard and screen-reader test; sitemap | Claude |

## 3. Editors and version control

**Version control is on automatically.** Every change to the site, by anyone (including Claude),
is a recorded commit with who, when and why. Nothing is ever lost: any file or the whole site can
be taken back to an earlier version. See [EDITING.md](../EDITING.md) for the step-by-step guide.

**Inviting an editor (Clemens, 5 minutes per person).**
1. The person creates a free GitHub account at https://github.com/signup and sends you their username.
2. Open https://github.com/orgs/laser-analytics-group/people and click **Invite member**.
3. **Owner** for the web postdoc (so two people can always manage the site); **Member** for the
   second postdoc and the EA.
4. For each Member: repository **Settings → Collaborators and teams → Write**.

**How edits go live.** Saving to the main branch publishes in about a minute (green tick under
**Actions**). If a build fails, the live site keeps its last good version.
**Reviewing first.** For larger changes, save to a new branch and open a pull request;
Clemens or the web postdoc reviews and clicks **Merge**.
**Undoing.** **History** on any file; **Revert** on any change.
**Protect the main branch (one-time, Clemens).** Settings → Rules → Rulesets → New branch ruleset,
target the default branch, tick **Restrict deletions** and **Block force pushes**.
**Snapshots.** Releases → Draft a new release at milestones, for example `launch-2027-02`.

## 4. Steps to launch (target: end of February 2027)

The one urgent item is asking CEB IT about the old site, whose Drupal 7 support ends in December 2026.

**This week**
- [ ] Invite the two postdocs and the EA to the GitHub organisation; protect the main branch.
- [ ] Email CEB IT: can laser.ceb.cam.ac.uk point at an external host (CNAME record), and what happens to the old site in December?
- [ ] Email CEB communications: approval for the Laser Lab film and the building photos; will CEB list the new site?

**December to January: finish the content**
- [ ] Portraits for every member, and a photo of Gabi.
- [ ] Answers to the questions in the appraisal table.
- [x] Software files copied from the old site into the repository; code links for recent tools. (11 Dec 2026: classic tools in laser-analytics-group/lag-software, which must be made public; every tool has Download and Source buttons in Version 4.)
- [ ] Accessibility statement, Privacy notice and a "page not found" page (Claude drafts, Clemens approves).
- [ ] Direct DOI links for publications, then a weekly automatic check for new papers (ORCID and Crossref), approved by a person before publishing.

**January: move to the final host**
- [ ] Cloudflare Pages account with the group email address, connected to this repository (build command `npx @11ty/eleventy`, output folder `_site`).
- [ ] Remove the GitHub Pages address prefix from the build; set the final address in `src/_data/site.json`.
- [x] Sitemap, robots.txt and canonical addresses (18 Dec); optional cookie-free visitor statistics still open.

**February: test and launch**
- [ ] Manual accessibility test (keyboard, screen reader, 200% zoom); check on iPhone, Android, Safari, Chrome, Firefox and Edge.
- [ ] Group review of every page; Clemens signs off.
- [x] Turn on search indexing (`noindex` to false in `site.json`), 18 Dec 2026 (Clemens).
- [ ] Launch day: CEB IT points laser.ceb.cam.ac.uk at the new host; check HTTPS, old-URL redirects and contact email; submit the sitemap to Google Search Console.
- [ ] Create the release `launch-2027-02` and announce the new site.

**After launch**
- [ ] Weekly publication check; termly reminder to update people, news and vacancies.
- [ ] One-page handover note; at least two owners at all times.

## 5. Open questions for others

**CEB IT:** CNAME for laser.ceb.cam.ac.uk to the new host? If not, permanent path-preserving 301
redirects to a new domain? What happens to the Drupal 7 site in December 2026?
**CEB communications:** OK to use the Laser Lab film and building photos? Keep LAG in the
research-groups listing, linking to the new site?
**University web team (if we keep a cam.ac.uk address):** any rules for cam.ac.uk addresses served
from external hosts (security headers, accessibility statement format)?

## 6. Background

The original plan with the hosting comparison, the old-to-new URL map, the content production
list and file specifications is in the shared Claude Doc:
https://claude.ai/artifact/JyE7trYyKXsNHRgRgare21 . The old-to-new URL map is also implemented
in `src/_redirects`.

## Change log

- 18 Dec 2026: CEB IT now forwards laser.ceb.cam.ac.uk to kaminskilab.org (keeping the path). Old addresses (our-equipment, directory, staff, about-us, news, publication summaries and more) now land on the matching new page. Added sitemap.xml, robots.txt, canonical addresses, social preview links and structured data (group, people, news) for search engines. Later the same day Clemens switched search indexing on.
- 12 Dec 2026: Version 4 went live at the root of kaminskilab.org (still noindex). The /v2/, /v3/ and /v4/ previews were removed; old /v4/ links are forwarded to the root. Before launch: preprints in Publications, 11 stories from the old news page, sticky Technology and Contact tabs, shared Contact banner, University and CEB logos, bookmark icons.
- 11 Dec 2026 (night): Software made downloadable. Classic tools moved from the old site into the new repository laser-analytics-group/lag-software (licences and credits kept); every tool on the Software page has Download and Source buttons (Version 4).
- 11 Dec 2026 (evening): Version 4 refined after Clemens's page-by-page review; slim Home draft at /v4/home-slim/.
- 11 Dec 2026: Version 4 published at /v4/ with the colleagues' feedback on version 3 (see section 0). Accessibility statement and privacy notice written.

- 1 Dec 2026 (later): 273 of 276 papers now have DOIs and link straight to the paper; 223 abstracts are searched (not shown), loaded only when someone types. GitHub job "Fetch DOIs and abstracts" (Actions tab, Run workflow) tops them up. Topic suggestions from abstracts in docs/topic-suggestions.md.

- 1 Dec 2026: Visit the lab map now uses OpenStreetMap's own marker, so the pin stays on the building when you pan or zoom. Publications re-tagged by hand (20 topics, including a new Reviews and perspectives category); search explained on the page.

| Date | Change |
| --- | --- |
| 2026-12-01 | Plan moved into the repository as the master copy. |
| 2026-11-30 | All pages built; appraisal; editors' guide; launch steps. |
| 2026-11-27 | Original plan and design mock-up. |
