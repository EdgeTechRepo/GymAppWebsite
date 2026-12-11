import Head from "next/head";

// Renders a schema.org JSON-LD block in the page <head>.
// `<` is escaped so text in the data can't close the script tag.
const JsonLd = ({ id, data }) => (
  <Head>
    <script
      key={`jsonld-${id}`}
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  </Head>
);

export default JsonLd;
