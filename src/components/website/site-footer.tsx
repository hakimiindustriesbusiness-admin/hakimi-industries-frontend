import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import {
  FaFacebookF,
  FaInstagram,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import {
  HiOutlineEnvelope,
  HiOutlineHome,
  HiOutlineInformationCircle,
  HiOutlineMapPin,
  HiOutlinePhone,
  HiOutlineShoppingBag,
  HiOutlineChatBubbleLeftRight,
  HiOutlineShare,
  HiOutlineSquares2X2,
} from "react-icons/hi2";
import { FooterBackToTopButton } from "@/components/website/footer-back-to-top-button";
import { brandConfig } from "@/config/appearance/brand.config";
import {
  websiteChromeConfig,
  websiteChromeMainNav,
} from "@/config/website/website-chrome.config";
import { websiteFooterConfig } from "@/config/website/website-footer.config";
import {
  websiteProductCatalog,
  websiteProductCategoryHref,
  websiteSiteConfig,
} from "@/config/website/site.config";

const quickLinkIcons: Record<string, IconType> = {
  "/": HiOutlineHome,
  "/about": HiOutlineInformationCircle,
  "/products": HiOutlineShoppingBag,
  "/contact": HiOutlineChatBubbleLeftRight,
};

function FooterSectionHeading({
  id,
  icon: Icon,
  children,
}: {
  id: string;
  icon: IconType;
  children: ReactNode;
}) {
  return (
    <h3 id={id} className="website-site-footer__heading">
      <Icon className="website-site-footer__heading-icon" aria-hidden />
      <span className="website-site-footer__heading-text">{children}</span>
    </h3>
  );
}

type FooterSocialLink = {
  href: string;
  label: string;
  menuLabel: string;
  Icon: IconType;
};

function FooterSocialLinks({
  links,
  className,
}: {
  links: readonly FooterSocialLink[];
  className?: string;
}) {
  return (
    <div className={className} aria-label="Social media">
      {links.map(({ href, label, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="website-site-footer__social-link"
          aria-label={label}
        >
          <Icon aria-hidden className="website-site-footer__social-icon" />
        </a>
      ))}
    </div>
  );
}

function FooterMobileSocialMenu({
  links,
}: {
  links: readonly FooterSocialLink[];
}) {
  return (
    <ul className="website-site-footer__contact">
      {links.map(({ href, label, menuLabel, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="website-site-footer__contact-item"
            aria-label={label}
          >
            <Icon className="website-site-footer__contact-icon" aria-hidden />
            <span className="website-site-footer__contact-text">{menuLabel}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function FooterNavLink({
  href,
  children,
  icon: Icon,
}: {
  href: string;
  children: ReactNode;
  icon: IconType;
}) {
  return (
    <Link href={href} className="website-site-footer__nav-link">
      <Icon className="website-site-footer__nav-link-icon" aria-hidden />
      <span className="website-site-footer__nav-link-text">{children}</span>
    </Link>
  );
}

export function SiteFooter() {
  const footerLogo = brandConfig.adminSidebarLogo.expanded;
  const { phoneDisplay, phoneTel, social } = websiteSiteConfig;
  const { businessEmail, businessLocation, legal, brandTagline, brandIntro } = websiteFooterConfig;
  const { whatsapp } = websiteChromeConfig;
  const whatsappHref = `https://wa.me/${whatsapp.waId}`;

  const socialLinks = [
    {
      href: whatsappHref,
      label: "WhatsApp",
      menuLabel: "WhatsApp",
      Icon: FaWhatsapp,
    },
    {
      href: social.instagram.url,
      label: social.instagram.handle,
      menuLabel: "Instagram",
      Icon: FaInstagram,
    },
    {
      href: social.facebook.url,
      label: social.facebook.handle,
      menuLabel: "Facebook",
      Icon: FaFacebookF,
    },
    {
      href: social.youtube.url,
      label: social.youtube.handle,
      menuLabel: "YouTube",
      Icon: FaYoutube,
    },
    {
      href: social.twitter.url,
      label: social.twitter.handle,
      menuLabel: "X",
      Icon: FaXTwitter,
    },
  ] as const;

  return (
    <footer className="website-site-footer">
      <FooterBackToTopButton />

      <div className="website-site-footer__main">
        <div className="website-site-footer__grid">
          <div className="website-site-footer__col website-site-footer__col--brand">
            <Link href="/" className="website-site-footer__logo-link">
              <Image
                src={footerLogo.path}
                alt={footerLogo.alt}
                width={footerLogo.width}
                height={footerLogo.height}
                className="website-site-footer__logo-img"
                sizes="(max-width: 640px) 296px, 368px"
              />
            </Link>
            <p className="website-site-footer__tagline">{brandTagline}</p>
            <p className="website-site-footer__intro">{brandIntro}</p>
          </div>

          <hr className="website-site-footer__mobile-rule" />

          <nav
            className="website-site-footer__col website-site-footer__col--quick"
            aria-labelledby="website-footer-quick-links"
          >
            <FooterSectionHeading id="website-footer-quick-links" icon={HiOutlineSquares2X2}>
              Quick Links
            </FooterSectionHeading>
            <ul className="website-site-footer__links">
              {websiteChromeMainNav.map((item) => (
                <li key={item.href}>
                  <FooterNavLink href={item.href} icon={quickLinkIcons[item.href]}>
                    {item.label}
                  </FooterNavLink>
                </li>
              ))}
            </ul>
          </nav>

          <nav
            className="website-site-footer__col website-site-footer__col--products"
            aria-labelledby="website-footer-products"
          >
            <FooterSectionHeading id="website-footer-products" icon={HiOutlineShoppingBag}>
              Our Products
            </FooterSectionHeading>
            <ul className="website-site-footer__links">
              {websiteProductCatalog.map((category) => (
                <li key={category.slug}>
                  <FooterNavLink href={websiteProductCategoryHref(category.slug)} icon={category.icon}>
                    {category.label}
                  </FooterNavLink>
                </li>
              ))}
            </ul>
          </nav>

          <hr className="website-site-footer__mobile-rule" />

          <div
            className="website-site-footer__col website-site-footer__col--contact"
            aria-labelledby="website-footer-contact"
          >
            <FooterSectionHeading id="website-footer-contact" icon={HiOutlineChatBubbleLeftRight}>
              Get In Touch
            </FooterSectionHeading>
            <ul className="website-site-footer__contact">
              <li>
                <a href={`tel:${phoneTel}`} className="website-site-footer__contact-item">
                  <HiOutlinePhone className="website-site-footer__contact-icon" aria-hidden />
                  <span className="website-site-footer__contact-text">{phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="website-site-footer__contact-item"
                  aria-label={`WhatsApp ${whatsapp.label}`}
                >
                  <FaWhatsapp className="website-site-footer__contact-icon" aria-hidden />
                  <span className="website-site-footer__contact-text">{whatsapp.label}</span>
                </a>
              </li>
              {businessEmail ? (
                <li>
                  <a
                    href={`mailto:${businessEmail}`}
                    className="website-site-footer__contact-item"
                  >
                    <HiOutlineEnvelope className="website-site-footer__contact-icon" aria-hidden />
                    <span className="website-site-footer__contact-text">{businessEmail}</span>
                  </a>
                </li>
              ) : (
                <li>
                  <Link href="/contact" className="website-site-footer__contact-item">
                    <HiOutlineEnvelope className="website-site-footer__contact-icon" aria-hidden />
                    <span className="website-site-footer__contact-text">
                      Business enquiries via contact form
                    </span>
                  </Link>
                </li>
              )}
              <li>
                <span className="website-site-footer__contact-item website-site-footer__contact-item--static">
                  <HiOutlineMapPin className="website-site-footer__contact-icon" aria-hidden />
                  <span className="website-site-footer__contact-text">{businessLocation}</span>
                </span>
              </li>
            </ul>
          </div>

          <nav
            className="website-site-footer__col website-site-footer__col--social-mobile"
            aria-labelledby="website-footer-social-mobile"
          >
            <FooterSectionHeading id="website-footer-social-mobile" icon={HiOutlineShare}>
              Social Media
            </FooterSectionHeading>
            <FooterMobileSocialMenu links={socialLinks} />
          </nav>
        </div>
      </div>

      <div className="website-site-footer__end website-site-footer__end--desktop">
        <div className="website-site-footer__social-band">
          <span className="website-site-footer__social-line" aria-hidden />
          <FooterSocialLinks
            links={socialLinks}
            className="website-site-footer__social website-site-footer__social--center website-site-footer__social--panel"
          />
          <span className="website-site-footer__social-line" aria-hidden />
        </div>
      </div>

      <div className="website-site-footer__bar">
        <div className="website-site-footer__bar-inner">
          <p className="website-site-footer__legal-copy">
            © {brandConfig.copyrightYear} {brandConfig.companyName}. All Rights Reserved.
          </p>
          <nav className="website-site-footer__legal-nav" aria-label="Legal">
            <Link href={legal.privacyHref} className="website-site-footer__legal-link">
              <span className="website-site-footer__nav-link-text">Privacy Policy</span>
            </Link>
            <Link href={legal.termsHref} className="website-site-footer__legal-link">
              <span className="website-site-footer__nav-link-text">Terms &amp; Conditions</span>
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}