import { HtmlBasePlugin } from "@11ty/eleventy";

export default function (eleventyConfig) {
  // Rewrites root-relative links (/assets/..., /news/...) when the site is served from a sub-path,
  // e.g. GitHub Pages at /lag-website/. Set with: npx @11ty/eleventy --pathprefix=/lag-website/
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/_redirects": "_redirects" });
  // Self-hosted fonts (no Google Fonts calls, so no third-party requests)
  eleventyConfig.addPassthroughCopy({
    "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2": "assets/fonts/inter-latin-wght-normal.woff2",
    "node_modules/@fontsource/source-serif-4/files/source-serif-4-latin-600-normal.woff2": "assets/fonts/source-serif-4-latin-600-normal.woff2"
  });
  eleventyConfig.addCollection("news", (api) =>
    api.getFilteredByGlob("src/news/*.md").sort((a, b) => b.date - a.date)
  );
  eleventyConfig.addFilter("head", (arr, n) => (arr || []).slice(0, n));
  // Publications: bold every author who is or was a member of the group (from people.json), not only the PI
  eleventyConfig.addFilter("boldMembers", (authors, people) => {
    const names = [];
    const add = (n) => { const w = String(n).replace(/^(Dr\.?|Professor|Prof\.?)\s+/i, "").replace(/\s+FREng$/, "").split(/\s+/).filter(Boolean);
      if (w.length > 1) names.push([w[w.length - 1].toLowerCase(), w[0][0].toUpperCase()]); };
    add(people.pi.name);
    (people.groups || []).forEach((g) => g.members.forEach((m) => add(m.name)));
    const a = people.alumni || {};
    (a.phd || []).forEach((x) => add(x[0]));
    ["postdocs", "visitors", "mphil"].forEach((k) => (a[k] || []).forEach(add));
    return String(authors).split(", ").map((au) => {
      const tail = au.match(/\s+(et al\.?)$/); const core = tail ? au.slice(0, -tail[0].length) : au;
      const m = core.match(/^(.+?)\s+([A-Z]{1,4})$/);
      const sn = m && m[1].split(/\s+/).pop().toLowerCase();
      // very short surnames (Li, Fan, Dai...) are too common to match safely
      const hit = m && sn.length > 3 && names.some(([s, i]) => s === sn && m[2][0] === i);
      return hit ? `<b>${core}</b>${tail ? tail[0] : ""}` : au;
    }).join(", ");
  });
  eleventyConfig.addFilter("initials", (name) => { const w = String(name).replace(/^(Dr\.?|Professor|Prof\.?)\s+/i, "").split(/\s+/).filter(Boolean); return ((w[0]||"")[0] + (w.length > 1 ? w[w.length-1][0] : "")).toUpperCase(); });
  eleventyConfig.addFilter("niceDate", (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
  );
  return { dir: { input: "src", includes: "_includes", data: "_data", output: "_site" } };
}
