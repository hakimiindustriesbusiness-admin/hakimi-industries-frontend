import Link from "next/link";
import Image from "next/image";
import { HiOutlineBars3 } from "react-icons/hi2";
import { SiteHeaderCta } from "@/components/website/site-header-cta";
import {
  websiteChromeConfig,
  websiteChromeMainNav,
} from "@/config/website/website-chrome.config";

/** Static shell while client navigation hydrates (usePathname). */
export function SiteMainNavFallback() {
  const { headerLogo: logo } = websiteChromeConfig;

  return (
    <div className="website-main-nav">
      <div className="website-main-nav__inner">
        <Link href="/" className="website-main-nav__logo-link">
          <Image
            src={logo.path}
            alt={logo.alt}
            width={logo.width}
            height={logo.height}
            priority
            className="website-main-nav__logo-img"
            sizes="(max-width: 640px) 152px, 168px"
          />
        </Link>

        <nav className="website-main-nav__desktop" aria-label="Primary">
          <ul className="website-main-nav__list">
            {websiteChromeMainNav.map((item) => (
              <li key={item.href} className="website-main-nav__item">
                <Link href={item.href} className="website-main-nav__link">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="website-main-nav__actions">
          <SiteHeaderCta />
          <button
            type="button"
            className="website-main-nav__menu-toggle"
            aria-label="Open menu"
            disabled
          >
            <HiOutlineBars3 className="website-main-nav__menu-icon" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}