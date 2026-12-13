/**
 * @type {import('next').NextConfig}
 */
const { publishedBlogSlugs } = require("./scripts/blog-posts");

// Old template pages that were live and may be indexed. Send them home with a 301.
const removedPages = [
  "/blogs/blog-1",
  "/blogs/blog-2",
  "/blogs/blog-3",
  "/blogs/blog-4",
  "/blogs/blog-5",
  "/elements",
];

// While the blog has no published posts, send /blogs home instead of showing an
// empty page. It is a temporary redirect (307), so nobody remembers it: publish a
// post in content/blogs and the next deploy shows /blogs again on its own.
const blogIsEmpty = publishedBlogSlugs().length === 0;

const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    const redirects = removedPages.map((source) => ({
      source,
      destination: "/",
      statusCode: 301,
    }));
    if (blogIsEmpty) {
      redirects.push({ source: "/blogs", destination: "/", permanent: false });
    }
    return redirects;
  },
};

module.exports = nextConfig;
