/**
 * @type {import('next').NextConfig}
 */

// Old template pages that were live and may be indexed. Send them home with a 301.
const removedPages = [
  "/blogs/blog-1",
  "/blogs/blog-2",
  "/blogs/blog-3",
  "/blogs/blog-4",
  "/blogs/blog-5",
  "/elements",
];

const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return removedPages.map((source) => ({
      source,
      destination: "/",
      statusCode: 301,
    }));
  },
};

module.exports = nextConfig;
