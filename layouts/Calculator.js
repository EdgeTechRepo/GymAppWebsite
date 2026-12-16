import config from "@config/config.json";
import { DownloadButton } from "@layouts/components/DownloadButton";
import JsonLd from "@layouts/components/JsonLd";
import OneRepMaxCalculator from "@layouts/components/OneRepMaxCalculator";
import { markdownify, plainify } from "@lib/utils/textConverter";
import { MDXRemote } from "next-mdx-remote";
import { useRouter } from "next/router";
import shortcodes from "./shortcodes/all";

// A free tool page: the calculator, then the explainer from the markdown body,
// then FAQs and a pitch for the app.
const Calculator = ({ data }) => {
  const { frontmatter, mdxContent } = data;
  const { title, description, intro, faqs = [], closing } = frontmatter;
  const { base_url } = config.site;
  const router = useRouter();
  const pageUrl = `${base_url}${router.asPath.split(/[?#]/)[0]}`;

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${pageUrl}#calculator`,
        name: plainify(title),
        url: pageUrl,
        description: plainify(description),
        applicationCategory: "HealthApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@id": `${base_url}/#organization` },
        author: {
          "@type": "Person",
          name: config.metadata.meta_author,
          url: `${base_url}/about`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${base_url}/` },
          { "@type": "ListItem", position: 2, name: plainify(title), item: pageUrl },
        ],
      },
      faqs.length > 0 && {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: plainify(faq.title),
          acceptedAnswer: { "@type": "Answer", text: plainify(faq.answer) },
        })),
      },
    ].filter(Boolean),
  };

  return (
    <>
      <JsonLd id="calculator" data={schema} />
      <section className="section pb-12">
        <div className="container">
          <div className="mx-auto max-w-[960px]">
            {markdownify(title, "h1", "text-center font-bold")}
            {markdownify(intro, "p", "mx-auto mt-4 max-w-[720px] text-center")}
            <div className="mt-10">
              <OneRepMaxCalculator />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-theme-light py-12">
        <div className="container">
          <div className="content mx-auto max-w-[720px]">
            <MDXRemote {...mdxContent} components={shortcodes} />
          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="py-12">
          <div className="container">
            <div className="mx-auto max-w-[720px]">
              <h2 className="font-bold">Frequently asked questions</h2>
              {faqs.map((faq) => (
                <div key={faq.title} className="mt-8">
                  {markdownify(faq.title, "h3", "h4 font-bold")}
                  {markdownify(faq.answer, "p", "faq-body mt-2")}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {closing && (
        <section className="bg-theme-light py-12">
          <div className="container text-center">
            {markdownify(closing.title, "h2", "h3 font-bold")}
            {markdownify(closing.content, "p", "mx-auto mt-4 max-w-[640px]")}
            <DownloadButton />
          </div>
        </section>
      )}
    </>
  );
};

export default Calculator;
