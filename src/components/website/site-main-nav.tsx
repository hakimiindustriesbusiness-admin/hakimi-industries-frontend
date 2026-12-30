"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { HiOutlineBars3, HiOutlineXMark } from "react-icons/hi2";
import { SiteHeaderCta } from "@/components/website/site-header-cta";
import {
  websiteChromeConfig,
  websiteChromeMainNav,
} from "@/config/website/website-chrome.config";
import { cn } from "@/lib/utils/cn";

function navIsActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

const MOBILE_MENU_TRANSITION_MS = 560;

export function SiteMainNav() {
  const pathname = usePathname();
  const mobileMenuId = useId();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileMenuPresent, setMobileMenuPresent] = useState(false);
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const mobileOpenAnimationStarted = useRef(false);

  const openMobileMenu = () => {
    setMobileMenuPresent(true);
  };

  const closeMobileMenu = () => {
    setMobileOpen(false);
  };

  useEffect(() => {
    closeMobileMenu();
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuPresent) {
      mobileOpenAnimationStarted.current = false;
      return;
    }
    if (mobileOpen || mobileOpenAnimationStarted.current) return;

    mobileOpenAnimationStarted.current = true;
    let outerFrame = 0;
    const innerFrame = requestAnimationFrame(() => {
      outerFrame = requestAnimationFrame(() => setMobileOpen(true));
    });
    return () => {
      cancelAnimationFrame(innerFrame);
      cancelAnimationFrame(outerFrame);
    };
  }, [mobileMenuPresent, mobileOpen]);

  useEffect(() => {
    if (mobileMenuPresent) return;
    setMobileOpen(false);
  }, [mobileMenuPresent]);

  useEffect(() => {
    if (mobileOpen) return;
    if (!mobileMenuPresent) return;
    const timer = window.setTimeout(() => setMobileMenuPresent(false), MOBILE_MENU_TRANSITION_MS);
    return () => window.clearTimeout(timer);
  }, [mobileOpen, mobileMenuPresent]);

  useEffect(() => {
    if (!mobileMenuPresent) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuPresent]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMobileMenu();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setHeaderScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const { headerLogo: logo } = websiteChromeConfig;

  return (
    <div className={cn("website-main-nav", headerScrolled && "website-main-nav--scrolled")}>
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
            {websiteChromeMainNav.map((item) => {
              const active = navIsActive(pathname, item.href);
              return (
                <li key={item.href} className="website-main-nav__item">
                  <Link
                    href={item.href}
                    className={cn(
                      "website-main-nav__link",
                      active && "website-main-nav__link--active",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="website-main-nav__actions">
          <SiteHeaderCta />

          <button
            type="button"
            className={cn(
              "website-main-nav__menu-toggle",
              mobileOpen && "website-main-nav__menu-toggle--open",
            )}
            aria-expanded={mobileOpen}
            aria-controls={mobileMenuId}
            onClick={() => {
              if (mobileOpen || mobileMenuPresent) {
                closeMobileMenu();
              } else {
                openMobileMenu();
              }
            }}
          >
            <span className="sr-only">{mobileOpen ? "Close menu" : "Open menu"}</span>
            <HiOutlineBars3 className="website-main-nav__menu-icon" aria-hidden />
          </button>
        </div>
      </div>

      {mobileMenuPresent ? (
      <div
        id={mobileMenuId}
        className={cn(
          "website-mobile-nav",
          "website-mobile-nav--present",
          mobileOpen && "website-mobile-nav--open",
        )}
        aria-hidden={!mobileOpen}
      >
        <div
          className="website-mobile-nav__backdrop"
          aria-hidden
          onClick={closeMobileMenu}
        />
        <div className="website-mobile-nav__panel" role="dialog" aria-modal="true" aria-label="Main menu">
          <div className="website-mobile-nav__head">
            <Link
              href="/"
              className="website-mobile-nav__logo-link"
              onClick={closeMobileMenu}
            >
              <Image
                src={logo.path}
                alt={logo.alt}
                width={logo.width}
                height={logo.height}
                className="website-mobile-nav__logo-img"
                sizes="184px"
              />
            </Link>
            <button
              type="button"
              className="website-mobile-nav__close"
              onClick={closeMobileMenu}
            >
              <span className="sr-only">Close menu</span>
              <HiOutlineXMark className="website-mobile-nav__close-icon" aria-hidden />
            </button>
          </div>

          <div className="website-mobile-nav__body">
            <nav aria-label="Mobile">
              <ul className="website-mobile-nav__list">
                {websiteChromeMainNav.map((item, index) => {
                  const active = navIsActive(pathname, item.href);
                  return (
                    <li
                      key={item.href}
                      className="website-mobile-nav__item"
                      style={{ "--website-mobile-nav-index": index } as CSSProperties}
                    >
                      <Link
                        href={item.href}
                        className={cn(
                          "website-mobile-nav__link",
                          active && "website-mobile-nav__link--active",
                        )}
                        onClick={closeMobileMenu}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <SiteHeaderCta
              className="website-primary-btn--mobile-panel"
              onClick={closeMobileMenu}
            />
          </div>
        </div>
      </div>
      ) : null}
    </div>
  );
}