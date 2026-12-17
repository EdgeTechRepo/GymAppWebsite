import { slug } from "github-slugger";

// Plain text of a markdown line: drop links, emphasis and code marks.
const plain = (md) =>
  md
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .trim();

// H2s of a post, with the same ids rehype-slug gives them in the page.
export const getHeadings = (content = "") =>
  content
    .replace(/```[\s\S]*?```/g, "")
    .split("\n")
    .filter((line) => /^## /.test(line))
    .map((line) => {
      const text = plain(line.slice(3));
      return { text, id: slug(text) };
    });

// Minutes to read at about 220 words a minute (prose only, no tables).
export const readingTime = (content = "") => {
  const words = content
    .split("\n")
    .filter((line) => !line.trim().startsWith("|"))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
};

// Up to `count` other posts. Posts this one links to rank first, then posts
// that link here, then shared title words; newest first on ties.
export const relatedPosts = (posts, current, count = 3) => {
  const stop = new Set(["a", "an", "the", "to", "and", "or", "of", "for", "how", "what", "is", "it", "your", "you", "vs", "on", "in", "with", "app", "workout"]);
  const words = (t) =>
    new Set(
      String(t)
        .toLowerCase()
        .match(/[a-z0-9]+/g)
        ?.filter((w) => !stop.has(w)) || []
    );
  const linksTo = (from, slug) => new RegExp(`\\]\\(/blogs/${slug}[)#]`).test(from.content || "");
  const mine = words(current.frontmatter.title);
  return posts
    .filter((p) => p.slug !== current.slug)
    .map((p) => {
      const shared = [...words(p.frontmatter.title)].filter((w) => mine.has(w)).length;
      const score = (linksTo(current, p.slug) ? 4 : 0) + (linksTo(p, current.slug) ? 2 : 0) + shared;
      return { p, score, date: new Date(p.frontmatter.date).getTime() };
    })
    .sort((a, b) => b.score - a.score || b.date - a.date)
    .slice(0, count)
    .map(({ p }) => ({
      slug: p.slug,
      title: p.frontmatter.title,
      description: p.frontmatter.description || "",
      minutes: readingTime(p.content),
    }));
};
