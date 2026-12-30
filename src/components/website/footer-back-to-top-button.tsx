"use client";

import { HiOutlineArrowUp } from "react-icons/hi2";

export function FooterBackToTopButton() {
  function scrollToTop() {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "instant" : "smooth" });
  }

  return (
    <button
      type="button"
      className="website-site-footer__scroll-top-link"
      onClick={scrollToTop}
    >
      <HiOutlineArrowUp className="website-site-footer__scroll-top-icon" aria-hidden />
      <span className="sr-only">Back to top</span>
    </button>
  );
}