import config from "@config/config.json";
import JsonLd from "@layouts/components/JsonLd";
import { markdownify, plainify } from "@lib/utils/textConverter";
import shortcodes from "@shortcodes/all";
import { MDXRemote } from "next-mdx-remote";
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

const PostSingle = ({ frontmatter, content, mdxContent, slug }) => {
  let { description, title, meta_title, image, date, lastmod, author } = frontmatter;
  description = description ? description : content.slice(0, 120);
  const { base_url } = config.site;
  const { blog_folder } = config.settings;
  const authorName = author || config.metadata.meta_author;
  const pageUrl = `${base_url}/${blog_folder}/${slug}`;
  const imagePath = image || config.metadata.meta_image;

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
      <section className="section">
        <div className="container">
          <div className="row">
            <article className="col-12 mx-auto text-center md:col-8">
              {image && (
                <Image
                  src={image}
                  height="500"
                  width="1000"
                  alt={title}
                  priority={true}
                  className="h-auto w-full rounded-lg"
                />
              )}
              {markdownify(title, "h1", "h2 mb-3 mt-6 text-left")}
              <p className="mb-8 text-left text-sm text-text">
                By <Link href="/about" className="text-primary">{authorName}</Link>
                {date && (
                  <>
                    {" · "}
                    <time dateTime={isoDay(date)}>{displayDay(date)}</time>
                  </>
                )}
              </p>

              <div className="content mb-16 text-left">
                <MDXRemote {...mdxContent} components={shortcodes} />
              </div>
            </article>
          </div>
        </div>
      </section>
    </Base>
  );
};

export default PostSingle;
