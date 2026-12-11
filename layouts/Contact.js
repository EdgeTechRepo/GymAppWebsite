import { markdownify } from "@lib/utils/textConverter";

const Contact = ({ data }) => {
  const { frontmatter } = data;
  const { title, info } = frontmatter;

  return (
    <section className="section">
      <div className="container">
        {markdownify(title, "h1", "text-center font-normal")}
        <div className="section row pb-0">
          <div className="content col-12 md:col-12 lg:col-12 text-center">
            {markdownify(info.title, "h4")}
            {markdownify(info.description, "p", "mt-4")}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
