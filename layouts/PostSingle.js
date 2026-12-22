import config from "@config/config.json";
import JsonLd from "@layouts/components/JsonLd";
import { markdownify, plainify } from "@lib/utils/textConverter";
import shortcodes from "@shortcodes/all";
import { MDXRemote } from "next-mdx-remote";
import { getHeadings, readingTime } from "@lib/utils/postMeta";
import Image from "next/image";
import Link from "next/link";
import Base from "./Baseof";

// Frontmatter dates arrive as ISO strings ("2026-12-15T00:00:00.000Z").
// Format in UTC so the day doesn't shift with the build machine's time zone.
const isoDay = (date) => (date ? String(date).slice(0, 10) : undefined);
const displayDay = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

const TocList = ({ headings }) => (
  <ol className="space-y-2 text-[15px] leading-snug">
    {headings.map((h) => (
      <li key={h.id}>
        <a href={`#${h.id}`} className="block text-[#4b5563] hover:text-primary-dark">
          {h.text}
        </a>
      </li>
    ))}
  </ol>
);

const DownloadCard = () => (
  <div className="rounded-xl border border-border bg-white p-6 text-center shadow-sm">
    <Image src="/images/logo.png" alt="" width={56} height={56} className="mx-auto rounded-xl" />
    <p className="mt-3 font-bold text-dark">GYM: Workout Progress Tracker</p>
    <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
      A simple workout log for iPhone. Build your program once, then log each set with one tap.
    </p>
    <a className="mt-4 inline-block" href={config.appStore.apple}>
      <Image
        width={150}
        height={40}
        src="/images/download_from_apple_store.svg"
        alt="Download GYM: Workout Progress Tracker on the App Store"
      />
    </a>
    <p className="mt-2 text-xs text-text">Free to download</p>
  </div>
);

const PostSingle = ({ frontmatter, content, mdxContent, slug, related = [] }) => {
  let { description, title, meta_title, image, date, lastmod, author } = frontmatter;
  description = description ? description : content.slice(0, 120);
  const { base_url } = config.site;
  const { blog_folder } = config.settings;
  const authorName = author || config.metadata.meta_author;
  const pageUrl = `${base_url}/${blog_folder}/${slug}`;
  const imagePath = image || config.metadata.meta_image;
  const headings = getHeadings(content);
  const minutes = readingTime(content);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${pageUrl}#article`,
        headline: plainify(title),
        description: plainify(description),
        url: pageUrl,
        mainEntityOfPage: pageUrl,
        image: `${base_url}${imagePath}`,
        datePublished: isoDay(date),
        dateModified: isoDay(lastmod || date),
        author: {
          "@type": "Person",
          name: authorName,
          url: `${base_url}/about`,
        },
        publisher: { "@id": `${base_url}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${base_url}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${base_url}/${blog_folder}` },
          { "@type": "ListItem", position: 3, name: plainify(title), item: pageUrl },
        ],
      },
    ],
  };

  return (
    <Base title={title} meta_title={meta_title} description={description} image={image}>
      <JsonLd id="article" data={schema} />
      <header className="bg-theme-light">
        <div className="container py-10 md:py-14">
          <div className="mx-auto max-w-[1100px]">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-2 text-sm text-[#4b5563]">
                <li><Link href="/" className="hover:text-primary-dark">Home</Link></li>
                <li aria-hidden="true">›</li>
                <li><Link href={`/${blog_folder}`} className="hover:text-primary-dark">Blog</Link></li>
              </ol>
            </nav>
            {markdownify(title, "h1", "mt-4 max-w-[820px] text-[2rem] font-bold leading-tight text-dark md:text-[2.75rem]")}
            {description && (
              <p className="mt-4 max-w-[760px] text-lg leading-relaxed text-[#4b5563]">{plainify(description)}</p>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-primary font-bold text-white">
                  KZ
                </span>
                <div>
                  <Link href="/about" className="font-bold text-dark hover:text-primary-dark">{authorName}</Link>
                  <div className="text-[#4b5563]">Founder of GYM: Workout Progress Tracker</div>
                </div>
              </div>
              <div className="text-[#4b5563]">
                {date && <time dateTime={isoDay(date)}>{displayDay(date)}</time>}
                {date && " · "}
                {minutes} min read
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="container py-10 md:py-14">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-12 lg:flex-row lg:items-start">
          <article className="min-w-0 flex-1 lg:max-w-[720px]">
            {headings.length > 2 && (
              <details className="mb-8 rounded-lg border border-border px-5 py-4 lg:hidden">
                <summary className="cursor-pointer font-bold text-dark">On this page</summary>
                <div className="mt-4">
                  <TocList headings={headings} />
                </div>
              </details>
            )}
            <div className="content post-content">
              <MDXRemote {...mdxContent} components={shortcodes} />
            </div>
          </article>

          <aside className="w-full shrink-0 space-y-8 lg:sticky lg:top-8 lg:w-[300px]">
            {headings.length > 2 && (
              <nav aria-label="On this page" className="hidden border-l-2 border-border pl-5 lg:block">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-dark">On this page</p>
                <TocList headings={headings} />
              </nav>
            )}
            <DownloadCard />
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-border">
          <div className="container py-12 md:py-16">
            <div className="mx-auto max-w-[1100px]">
              <h2 className="text-2xl font-bold text-dark">Keep reading</h2>
              <div className="mt-6 grid gap-6 md:grid-cols-3">
                {related.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/${blog_folder}/${p.slug}`}
                    className="group flex flex-col rounded-xl border border-border bg-theme-light p-6 transition hover:shadow-md"
                  >
                    <span className="text-xs text-[#4b5563]">{p.minutes} min read</span>
                    <span className="mt-2 text-lg font-bold leading-snug text-dark group-hover:text-primary-dark">{p.title}</span>
                    <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#4b5563]">{plainify(p.description)}</span>
                    <span className="mt-auto pt-4 text-sm font-bold text-primary-dark">Read post →</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </Base>
  );
};

export default PostSingle;
