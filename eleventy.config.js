import { HtmlBasePlugin } from "@11ty/eleventy";
import { existsSync } from "node:fs";
import structuredData from "./lib/structured-data.js";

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
  // Use a smaller copy from /assets/images/thumbs/ when one exists (for cards and lists)
  eleventyConfig.addFilter("thumb", (src) => {
    const t = String(src || "").replace("/assets/images/", "/assets/images/thumbs/");
    return t !== src && existsSync("src" + t) ? t : src;
  });
  eleventyConfig.addFilter("structuredData", structuredData);
  eleventyConfig.addFilter("head", (arr, n) => (arr || []).slice(0, n));
  eleventyConfig.addFilter("initials", (name) => { const w = String(name).replace(/^(Dr\.?|Professor|Prof\.?)\s+/i, "").split(/\s+/).filter(Boolean); return ((w[0]||"")[0] + (w.length > 1 ? w[w.length-1][0] : "")).toUpperCase(); });
  eleventyConfig.addFilter("niceDate", (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
  );
  return { dir: { input: "src", includes: "_includes", data: "_data", output: "_site" } };
}
