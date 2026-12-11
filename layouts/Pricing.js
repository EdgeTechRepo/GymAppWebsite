import { markdownify } from "@lib/utils/textConverter";
import Link from "next/link";

// "/ month", "/ year", or "one-time" for a plan that never renews.
const priceSuffix = (type) => (type === "one-time" ? "one-time" : `/ ${type}`);

function Pricing({ data }) {
  const {
    frontmatter: { title, plans, note },
  } = data;
  return (
    <section className="section">
      <div className="container">
        <h1 className="text-center font-normal">{title}</h1>
        <div className="section row -mt-10 justify-center md:mt-0">
          {plans.map((plan, index) => (
            <div
              className={`col-12 md:col-4 ${!plan.recommended ? "lg:px-0" : "col-recommended"
                }`}
              key={plan.title + index}
            >
              <div className="card text-center">
                <h2 className="h4">{plan.title}</h2>
                <div className="mt-5">
                  <span className="text-5xl text-dark">${plan.price}</span>
                  <span> {priceSuffix(plan.type)}</span>
                </div>
                {plan.type === "year" && (
                  <p className="mt-2 text-sm">
                    About ${(Math.floor((plan.price / 12) * 100) / 100).toFixed(2)} a month
                  </p>
                )}
                <h3 className="h5 mt-2 font-normal text-text">
                  {plan.subtitle}
                </h3>
                <ul className="mt-5">
                  {plan.features.map((feature, index) => (
                    <li className="mb-[10px] leading-5" key={index}>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  className={`btn mt-5 ${plan.recommended ? "btn-primary" : "btn-outline-primary"
                    }`}
                  href={plan.button.link}
                  rel={plan.button.rel}
                >
                  {plan.button.label}
                </Link>
              </div>
            </div>
          ))}
        </div>
        {markdownify(note, "p", "faq-body mx-auto max-w-[640px] text-center")}
      </div>
    </section>
  );
}

export default Pricing;
