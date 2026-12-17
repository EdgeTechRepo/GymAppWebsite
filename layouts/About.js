import config from "@config/config.json";
import social from "@config/social.json";
import { DownloadButton } from "@layouts/components/DownloadButton";
import JsonLd from "@layouts/components/JsonLd";
import { markdownify } from "@lib/utils/textConverter";

const About = ({ data }) => {
  const { frontmatter } = data;
  const { title, info } = frontmatter;
  const { base_url } = config.site;

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Kevin Zhang",
    url: `${base_url}/about`,
    jobTitle: "Founder",
    worksFor: {
      "@type": "Organization",
      "@id": `${base_url}/#organization`,
      name: config.params.company,
      url: base_url,
    },
    sameAs: [social.instagram].filter(Boolean),
  };

  return (
    <section className="section">
      <JsonLd id="person" data={personSchema} />
      <div className="container">
        {markdownify(title, "h1", "text-center font-normal")}
        <div className="row pb-0">
          <div className="content col-12 text-center space-y-2">
            {markdownify(info.title, "h2", "h4")}
            {info.paragraphs.map((paragraph, i) => (
              <div key={i}>
                {markdownify(paragraph, "p", "mx-auto mt-4 max-w-[640px]")}
              </div>
            ))}
            {info.video && (
            <iframe
              style={{ aspectRatio: 1.72 }}
              className="w-full sm:mx-auto sm:w-[60%]"
              src={info.video}
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            ></iframe>
            )}
            <DownloadButton />
            <div className="section">
              <h3>Connect With Me</h3>
              {info.connectMe.map((line, i) => (
                <div key={i}>{markdownify(line, "p", "mt-4")}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
