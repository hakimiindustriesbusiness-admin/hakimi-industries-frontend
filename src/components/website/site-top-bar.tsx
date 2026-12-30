import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa6";
import { websiteChromeConfig } from "@/config/website/website-chrome.config";
import { websiteSiteConfig } from "@/config/website/site.config";

function MobileTopBarSocialGroup() {
  const { whatsapp } = websiteChromeConfig;
  const { social } = websiteSiteConfig;
  const whatsappHref = `https://wa.me/${whatsapp.waId}`;

  return (
    <>
      <a
        className="website-top-bar__mobile-link"
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className="website-top-bar__mobile-icon-wrap" aria-hidden>
          <FaWhatsapp className="website-top-bar__mobile-icon" />
        </span>
        <span className="website-top-bar__mobile-label">{whatsapp.label}</span>
      </a>

      <span className="website-top-bar__mobile-dot" aria-hidden />

      <a
        className="website-top-bar__mobile-link"
        href={social.instagram.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className="website-top-bar__mobile-icon-wrap" aria-hidden>
          <FaInstagram className="website-top-bar__mobile-icon" />
        </span>
        <span className="website-top-bar__mobile-label">{social.instagram.handle}</span>
      </a>

      <span className="website-top-bar__mobile-dot" aria-hidden />

      <a
        className="website-top-bar__mobile-link"
        href={social.facebook.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className="website-top-bar__mobile-icon-wrap" aria-hidden>
          <FaFacebookF className="website-top-bar__mobile-icon" />
        </span>
        <span className="website-top-bar__mobile-label">{social.facebook.handle}</span>
      </a>

      <span className="website-top-bar__mobile-dot" aria-hidden />
    </>
  );
}

/** Top bar: desktop marquee + WhatsApp rail; mobile gold strip with social links. */
export function SiteTopBar() {
  const { topBarMessages, tagline, whatsapp } = websiteChromeConfig;
  const { social } = websiteSiteConfig;
  const whatsappHref = `https://wa.me/${whatsapp.waId}`;

  const messageTicker = topBarMessages.flatMap((item) => {
    const Icon = item.icon;
    return [
      <span key={item.text} className="website-top-bar__message">
        <Icon className="website-top-bar__message-icon" aria-hidden />
        <span>{item.text}</span>
      </span>,
      <span
        key={`${item.text}-sep`}
        className="website-top-bar__message-sep"
        aria-hidden
      />,
    ];
  });

  return (
    <div className="website-top-bar">
      <div className="website-top-bar__desktop-inner">
        <div className="website-top-bar__scroll">
          <div className="website-top-bar__marquee" aria-hidden>
            <div className="website-top-bar__marquee-track">
              <div className="website-top-bar__marquee-group">{messageTicker}</div>
              <div className="website-top-bar__marquee-group">{messageTicker}</div>
            </div>
          </div>
        </div>

        <a
          className="website-top-bar__whatsapp"
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          title={`WhatsApp ${whatsapp.label}`}
        >
          <span className="website-top-bar__icon-badge" aria-hidden>
            <FaWhatsapp className="website-top-bar__icon" />
          </span>
          <span className="website-top-bar__whatsapp-label">{whatsapp.label}</span>
        </a>
      </div>

      <div className="website-top-bar__mobile">
        <div className="website-top-bar__mobile-marquee" aria-hidden>
          <div className="website-top-bar__mobile-track">
            <div className="website-top-bar__mobile-group">
              <MobileTopBarSocialGroup />
            </div>
            <div className="website-top-bar__mobile-group">
              <MobileTopBarSocialGroup />
            </div>
          </div>
        </div>
      </div>

      <div className="sr-only">
        <p>{tagline.text}</p>
        <ul>
          {topBarMessages.map((item) => (
            <li key={item.text}>{item.text}</li>
          ))}
        </ul>
        <a href={whatsappHref}>WhatsApp {whatsapp.label}</a>
        <a href={social.instagram.url}>Instagram {social.instagram.handle}</a>
        <a href={social.facebook.url}>Facebook {social.facebook.handle}</a>
      </div>
    </div>
  );
}