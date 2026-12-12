import Social from "@components/Social";
import config from "@config/config.json";
import menu from "@config/menu.json";
import social from "@config/social.json";
import { DownloadButton } from "@layouts/components/DownloadButton";
import { markdownify } from "@lib/utils/textConverter";
import Image from "next/image";
import Link from "next/link";

const Footer = () => {
  const { company, support_email } = config.params;
  const { footer } = menu;
  return (
    <footer className="section bg-theme-light pb-0">
      <div className="container">
        {/* footer menu */}
        <div className="row">
          {footer.map((col) => {
            return (
              <div className="mb-12 sm:col-6 lg:col-3" key={col.name}>
                {markdownify(col.name, "h2", "h4")}
                <ul className="mt-6">
                  {col?.menu.map((item) => (
                    <li className="mb-1" key={item.text}>
                      <Link href={item.url} rel="">
                        {item.text}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          {/* social icons */}
          <div className="md-12 sm:col-6 lg:col-3">
            <DownloadButton />
            <p className="mt-4">
              <a href={`mailto:${support_email}`}>{support_email}</a>
            </p>
            <Social source={social} className="social-icons mt-2 mb-8" />
          </div>
        </div>
        {/* copyright */}
        <div className="border-t border-border py-6">
          <p className="text-sm text-center">
            ©{new Date().getFullYear()} by {company}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
