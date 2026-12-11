import config from "@config/config.json";
import Base from "@layouts/Baseof";
import { markdownify } from "@lib/utils/textConverter";
import Image from "next/image";
import Link from "next/link";
import { Autoplay, Pagination } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/swiper.min.css";
// import 'swiper/css/pagination';
import { getListPage } from "../lib/contentParser";
import { DeviceFrameset } from 'react-device-frameset'
import 'react-device-frameset/styles/marvel-devices.min.css'
import { DownloadButton } from "@layouts/components/DownloadButton";
import { Reivew } from "@layouts/components/Review";
import LoopVideo from "@layouts/components/LoopVideo";
import JsonLd from "@layouts/components/JsonLd";
import social from "@config/social.json";

const Home = ({ frontmatter, plans }) => {
  const { banner, services, reviews } = frontmatter;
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
    name: title,
    operatingSystem: "iOS",
    applicationCategory: "HealthApplication",
    description: config.metadata.meta_description,
    url: base_url,
    downloadUrl: config.appStore.apple,
    installUrl: config.appStore.apple,
    image: `${base_url}${config.metadata.meta_image}`,
    publisher: { "@id": `${base_url}/#organization` },
    offers: plans.map((plan) => ({
      "@type": "Offer",
      name: plan.title,
      price: plan.price,
      priceCurrency: "USD",
      url: config.appStore.apple,
    })),
  };

  return (
    <Base title={title}>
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
              {/* <Image
                className="mx-auto mt-12 rounded-lg"
                src={banner.image}
                width={750}
                height={390}
                alt="banner image"
                priority
              /> */}
            </div>
          </div>

        </div>
      </section>

      {/* Features */}
      {/* <section className="section bg-theme-light">
        <div className="container">
          <div className="text-center">
            <h2>{markdownify(feature.title)}</h2>
          </div>
          <div className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {feature.features.map((item, i) => (
              <div
                className="feature-card rounded-xl bg-white p-5 pb-8 text-center"
                key={`feature-${i}`}
              >
                {item.icon && (
                  <Image
                    className="mx-auto"
                    src={item.icon}
                    width={30}
                    height={30}
                    alt=""
                  />
                )}
                <div className="mt-4">
                  {markdownify(item.name, "h3", "h5")}
                  <p className="mt-3">{item.content}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* services */}
      {services.map((service, index) => {
        const isOdd = index % 2 > 0;
        return (
          <section
            key={`service-${index}`}
            className={`section ${isOdd && "bg-theme-light"}`}
          >
            <div className="container">
              <div className="items-center gap-8 md:grid md:grid-cols-2">
                {/* Content */}
                <div
                  className={`mt-5 md:mt-0 p-2 max-w-[500px] ${!isOdd && "md:order-2"
                    }`}
                >
                  <h2 className="font-bold leading-[40px]">{service?.title}</h2>
                  <p className="mt-4 mb-2">{service?.content}</p>
                  {service.button.enable && (
                    <Link
                      href={service?.button.link}
                      className="cta-link inline-flex items-center text-primary"
                    >
                      {service?.button.label}
                      <Image
                        className="ml-1"
                        src="/images/arrow-right.svg"
                        width={18}
                        height={14}
                        alt="arrow"
                      />
                    </Link>
                  )}
                </div>

                {/* Image */}
                <div className={`${!isOdd && "md:order-1"}`}>
                  <div className={"scale-[80%] ml-[-31.25px]  my-[-82px]"}>
                    <DeviceFrameset device="iPhone X" color="gold" width={380} height={820}>
                      <div className={" bg-bg h-full"}>
                        <LoopVideo
                          className={"pt-6"}
                          src={service?.image}
                          width={380}
                          height={772}
                          title={service.title}
                          eager={index === 0}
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

      {/* workflow */}
      {/* <section className="section pb-0">
        <div className="mb-8 text-center">
          {markdownify(
            workflow.title,
            "h2",
            "mx-auto max-w-[400px] font-bold leading-[44px]"
          )}
          {markdownify(workflow.description, "p", "mt-3")}
        </div>
        <Image
          src={workflow.image}
          alt="workflow image"
          width={1920}
          height={296}
        />
      </section> */}

      <section className={"bg-theme-light py-12"}>
        <div className={"container text-center"}>
          <h2>Customer Reviews</h2>
        </div>
        <div className={"flex items-center justify-center my-8 container "}>
          <Swiper
            modules={[Autoplay]}
            // pagination={
            //   { clickable: true }
            // }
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

      <section className={"container text-center py-12 "}>
        <h2>Start your 1-week free trial</h2>
        <p className="mt-4">
          The free trial comes with the Annual plan.{" "}
          <Link href="/pricing" className="text-primary">
            See all plans
          </Link>{" "}
          or{" "}
          <Link href="/faq" className="text-primary">
            read the FAQ
          </Link>
          .
        </p>
        <DownloadButton />
      </section>

      {/* Cta */}
      {/* <Cta cta={call_to_action} /> */}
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
