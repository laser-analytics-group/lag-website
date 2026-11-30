# Editing the LAG website: a guide for editors

Everything about the site lives in this GitHub repository. Every change is recorded,
so nothing can be lost: any earlier version can be looked at or brought back.

## 1. Getting access
1. Create a free GitHub account at https://github.com/signup (use your Cambridge email).
2. Send your GitHub username to Clemens. He invites you at
   https://github.com/orgs/laser-analytics-group/people (Invite member).
3. Accept the invitation in the email GitHub sends you.

Roles:
- **Owner** (Clemens and the web postdoc): can change settings and add people.
- **Member with Write access** (other editors): can edit pages and news.

## 2. How a change goes live
Any change saved to the `main` branch is rebuilt and published automatically in
about a minute. You can watch progress under the **Actions** tab: a green tick means
it is live, a red cross means the build failed and the live site stays as it was.

## 3. Making a quick change in the browser (no software needed)
1. Open the file on github.com (see the table below), then click the pencil icon.
2. Make your change. Use **Preview** to check it.
3. Click **Commit changes...** and write one line saying what you changed.
   - Small fix: choose "Commit directly to the main branch".
   - Anything you want someone to check first: choose "Create a new branch and start a
     pull request". Clemens or the web postdoc reviews it and clicks **Merge**.

| To change | Edit this file |
| --- | --- |
| A news story | `src/news/` (one file per story) |
| Home page text and media | `src/_data/home.json` |
| People | `src/_data/people.json` |
| Publications and their topic tags | `src/_data/publications.json` (topic keywords in `src/_data/pubtopics.json`) |
| Research page | `src/_data/research.json` |
| Facilities table | `src/_data/facilities.json` |
| Software list | `src/_data/software.json` |
| Seminar speakers | `src/_data/speakers.json` |
| Join us, Work with us, Visit | `src/join-us/index.njk`, `src/work-with-us/index.njk`, `src/contact/index.njk` |
| Address, menu, contact email | `src/_data/site.json` |

## 4. Adding a news story
1. Go to `src/news/`, click **Add file → Create new file**.
2. Name it `YYYY-MM-DD-short-name.md`, for example `2027-01-15-poster-prize.md`.
3. Start it like this, then write the story underneath:

       ---
       title: Rebecca wins the poster prize at FOM 2027
       date: 2027-01-15
       category: Group news
       summary: One or two sentences for the news card.
       ---
       Story text in plain paragraphs. **Bold** and [links](https://example.org) work.

4. Pictures: upload them to `src/assets/images/news/` (Add file → Upload files), named
   like `news-poster-prize.jpg`, then add to the story:
   `<figure class="story-media"><img src="/assets/images/news/news-poster-prize.jpg" alt="What the picture shows"></figure>`

Or simply ask Claude to do it, with the text and photos.

## 5. Adding or removing a person
In `src/_data/people.json`, copy an existing entry inside "Postdoctoral researchers" or
"PhD students" and change the details. Keep the commas between entries. To add a photo,
upload a square head-and-shoulders photo to `src/assets/images/people/` and add
`"photo": "/assets/images/people/people-firstname-lastname.jpg"` to the entry.
When someone leaves, move their name into the right list under "alumni".

## 6. Version control: seeing and undoing changes
- **History of a file:** open the file and click **History**.
- **History of the whole site:** the **Commits** link on the repository front page.
- **Undo a change:** open the commit, click the "..." menu and choose **Revert**
  (or ask Claude to revert it). Reverting creates a new change, so the history stays complete.
- **Snapshots:** to mark an important version (for example the launch), use **Releases → Draft a new release** on the repository page and give it a name such as `launch-2027-02`.

Good habits: one change per commit, a clear one-line message, and a pull request for
anything large.

## 7. If something breaks
If the Actions tab shows a red cross, the live site keeps its last good version.
Open the failed run to see the error, or revert your last change.
