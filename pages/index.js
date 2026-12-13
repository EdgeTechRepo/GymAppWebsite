import config from "@config/config.json";
import Base from "@layouts/Baseof";
import { markdownify } from "@lib/utils/textConverter";
import { Autoplay } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/swiper.min.css";
import { getListPage } from "../lib/contentParser";
import { DeviceFrameset } from 'react-device-frameset'
import 'react-device-frameset/styles/marvel-devices.min.css'
import { DownloadButton } from "@layouts/components/DownloadButton";
import { Reivew } from "@layouts/components/Review";
import LoopVideo from "@layouts/components/LoopVideo";
import JsonLd from "@layouts/components/JsonLd";
import social from "@config/social.json";

// Billing period of each plan type in pricing.md, as an ISO 8601 duration.
const BILLING_DURATION = { month: "P1M", year: "P1Y" };

const Home = ({ frontmatter, plans }) => {
  const {
    meta_title,
    description,
    app_description,
    banner,
    sections,
    reviews_title,
    reviews_content,
    reviews,
    closing,
  } = frontmatter;
  const { title, base_url, logo } = config.site;

  const organization = {
    "@type": "Organization",
    "@id": `${base_url}/#organization`,
    name: config.params.company,
    url: base_url,
    logo: `${base_url}${logo}`,
    sameAs: [social.instagram, config.appStore.apple].filter(Boolean),
  };
  const app = {
    "@type": "MobileApplication",
    "@id": `${base_url}/#app`,
    name: title,
    operatingSystem: "iOS 16.4 or later",
    applicationCategory: "HealthApplication",
    description: app_description,
    url: `${base_url}/`,
    downloadUrl: config.appStore.apple,
    installUrl: config.appStore.apple,
    image: `${base_url}${config.metadata.meta_image}`,
    publisher: { "@id": `${base_url}/#organization` },
    offers: plans.map((plan) => {
      const price = String(plan.price);
      const offer = {
        "@type": "Offer",
        name: plan.title,
        price,
        priceCurrency: "USD",
        url: config.appStore.apple,
      };
      const billingDuration = BILLING_DURATION[plan.type];
      if (billingDuration) {
        offer.priceSpecification = {
          "@type": "UnitPriceSpecification",
          price,
          priceCurrency: "USD",
          billingDuration,
        };
      }
      return offer;
    }),
  };

  return (
    <Base title={title} meta_title={meta_title} description={description}>
      <JsonLd
        id="home"
        data={{ "@context": "https://schema.org", "@graph": [organization, app] }}
      />
      {/* Banner */}
      <section className="section pb-[50px]">
        <div className="container">
          <div className="row text-center">
            <div className="mx-auto lg:col-10">
              <h1 className="font-primary font-bold">{banner.title}</h1>
              <p className="mt-4 lg:mx-40">{markdownify(banner.content)}</p>
              <DownloadButton />
              {markdownify(banner.note, "p", "mt-4 text-sm")}
            </div>
          </div>
        </div>
      </section>

      {/* Questions and answers */}
      {sections.map((section, index) => {
        const shaded = index % 2 > 0 ? "bg-theme-light" : "";
        const answer = (
          <>
            <h2 className="font-bold leading-[40px]">{section.title}</h2>
            {markdownify(section.content, "div", "content mt-4")}
            {section.quote && (
              <figure className="mt-6 border-l-4 border-primary pl-4">
                <blockquote className="italic">“{section.quote.text}”</blockquote>
                <figcaption className="mt-2 text-sm">
                  — {section.quote.author}
                </figcaption>
              </figure>
            )}
          </>
        );

        if (!section.image) {
          return (
            <section key={`section-${index}`} className={`py-12 ${shaded}`}>
              <div className="container">
                <div className="mx-auto max-w-[720px] p-2">{answer}</div>
              </div>
            </section>
          );
        }

        // Sections with a screen recording alternate sides; count only those.
        const imageIndex = sections
          .slice(0, index)
          .filter((earlier) => earlier.image).length;
        const textFirst = imageIndex % 2 > 0;
        const eager = imageIndex === 0;
        return (
          <section key={`section-${index}`} className={`section ${shaded}`}>
            <div className="container">
              <div className="items-center gap-8 md:grid md:grid-cols-2">
                <div
                  className={`mt-5 md:mt-0 p-2 max-w-[500px] ${!textFirst && "md:order-2"}`}
                >
                  {answer}
                </div>
                <div className={`${!textFirst && "md:order-1"}`}>
                  <div className={"scale-[80%] ml-[-31.25px]  my-[-82px]"}>
                    <DeviceFrameset device="iPhone X" color="gold" width={380} height={820}>
                      <div className={" bg-bg h-full"}>
                        <LoopVideo
                          className={"pt-6"}
                          src={section.image}
                          width={380}
                          height={772}
                          title={section.title}
                          eager={eager}
                        />
                      </div>
                    </DeviceFrameset>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {/* Reviews */}
      <section className={"bg-theme-light py-12"}>
        <div className={"container"}>
          <div className="mx-auto max-w-[720px] p-2 text-center">
            <h2>{reviews_title}</h2>
            {markdownify(reviews_content, "p", "mt-4")}
          </div>
        </div>
        <div className={"flex items-center justify-center my-8 container "}>
          <Swiper
            modules={[Autoplay]}
            autoplay={{
              delay: 5000,
              disableOnInteraction: false,
            }}
            init={false}
          >
            {
              reviews.map((review, i) => <SwiperSlide key={i}>
                <Reivew user={review.user} title={review.title} comment={review.comment} />
              </SwiperSlide>)
            }
          </Swiper>
        </div>
      </section>

      {/* Closing call to action */}
      <section className={"container text-center py-12 "}>
        <p className="h3">{closing}</p>
        <DownloadButton />
      </section>
    </Base>
  );
};

export const getStaticProps = async () => {
  const homePage = await getListPage("content/_index.md");
  const { frontmatter } = homePage;
  const pricingPage = await getListPage("content/pricing.md");
  return {
    props: {
      frontmatter,
      plans: pricingPage.frontmatter.plans,
    },
  };
};

export default Home;
