// Writes public/sitemap.xml from the pages in content/.
// Runs automatically before `npm run build` (see "prebuild" in package.json).
// Run by hand with: node scripts/generate-sitemap.js
const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");
const { publishedBlogSlugs } = require("./blog-posts");

const SITE_URL = "https://www.getyourmetrics.com";
const CONTENT_DIR = path.join(__dirname, "..", "content");
const OUTPUT = path.join(__dirname, "..", "public", "sitemap.xml");

// Template pages that should not be indexed.
const EXCLUDE = new Set(["404"]);

const pages = fs
  .readdirSync(CONTENT_DIR)
  .filter((file) => file.endsWith(".md") && !file.startsWith("_"))
  .map((file) => {
    const slug = file.replace(/\.md$/, "");
    const { data } = matter(fs.readFileSync(path.join(CONTENT_DIR, file), "utf-8"));
    return { slug, data };
  })
  .filter(({ slug, data }) => !EXCLUDE.has(slug) && !data.draft && !data.noindex)
  .map(({ slug }) => `/${slug}`)
  .sort();

// The blog index and its posts are listed only once there is at least one post.
const blogSlugs = publishedBlogSlugs();
const blogUrls = blogSlugs.length
  ? ["/blogs", ...blogSlugs.sort().map((slug) => `/blogs/${slug}`)]
  : [];

const urls = ["/", ...pages, ...blogUrls];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url>\n    <loc>${SITE_URL}${url === "/" ? "/" : url}</loc>\n  </url>`).join("\n")}
</urlset>
`;

fs.writeFileSync(OUTPUT, xml);
console.log(`sitemap.xml: wrote ${urls.length} URLs`);
