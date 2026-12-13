// Lists the published blog posts in content/blogs, as URL slugs.
// Used at build time by next.config.js (to hide /blogs while it is empty) and by
// generate-sitemap.js. Keep these rules in step with getSinglePage in
// lib/contentParser.js, which decides what the blog pages themselves show:
// files starting with "_" are skipped, as are posts with `draft: true` and
// posts dated in the future.
const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");

const BLOG_DIR = path.join(__dirname, "..", "content", "blogs");

const publishedBlogSlugs = () => {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith(".md") && !file.startsWith("_"))
    .map((file) => {
      const { data } = matter(fs.readFileSync(path.join(BLOG_DIR, file), "utf-8"));
      const slug = data.url ? data.url.replace("/", "") : file.replace(/\.md$/, "");
      return { slug, data };
    })
    .filter(({ data }) => !data.draft && data.layout !== "404")
    .filter(({ data }) => new Date(data.date || new Date()) <= new Date())
    .map(({ slug }) => slug);
};

module.exports = { publishedBlogSlugs };
