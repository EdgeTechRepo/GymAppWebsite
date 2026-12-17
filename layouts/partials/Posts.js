import config from "@config/config.json";
import { readingTime } from "@lib/utils/postMeta";
import { plainify } from "@lib/utils/textConverter";
import Link from "next/link";

const displayDay = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

const Meta = ({ post }) => (
  <span className="text-xs text-[#4b5563]">
    {post.frontmatter.date && (
      <time dateTime={String(post.frontmatter.date).slice(0, 10)}>
        {displayDay(post.frontmatter.date)}
      </time>
    )}
    {post.frontmatter.date && " · "}
    {readingTime(post.content)} min read
  </span>
);

const Posts = ({ posts }) => {
  const { blog_folder } = config.settings;
  if (!posts.length) {
    return (
      <p className="section pb-0 text-center">
        No articles yet. Check back soon.
      </p>
    );
  }
  const [featured, ...rest] = posts;
  return (
    <div className="mx-auto max-w-[1100px] pt-10 md:pt-14">
      <Link
        href={`/${blog_folder}/${featured.slug}`}
        className="group block rounded-2xl bg-theme-light p-8 transition hover:shadow-md md:p-12"
      >
        <span className="text-xs font-bold uppercase tracking-wider text-primary-dark">
          Latest
        </span>
        <h2 className="mt-3 max-w-[760px] text-2xl font-bold leading-tight text-dark group-hover:text-primary-dark md:text-[2rem]">
          {featured.frontmatter.title}
        </h2>
        <p className="mt-3 max-w-[720px] text-base leading-relaxed text-[#4b5563] md:text-lg">
          {plainify(featured.frontmatter.description)}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Meta post={featured} />
          <span className="text-sm font-bold text-primary-dark">Read post →</span>
        </div>
      </Link>

      {rest.length > 0 && (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((post) => (
            <Link
              key={post.slug}
              href={`/${blog_folder}/${post.slug}`}
              className="group flex flex-col rounded-xl border border-border bg-white p-6 transition hover:shadow-md"
            >
              <Meta post={post} />
              <h2 className="mt-2 text-lg font-bold leading-snug text-dark group-hover:text-primary-dark">
                {post.frontmatter.title}
              </h2>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#4b5563]">
                {plainify(post.frontmatter.description)}
              </p>
              <span className="mt-auto pt-4 text-sm font-bold text-primary-dark">
                Read post →
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Posts;
