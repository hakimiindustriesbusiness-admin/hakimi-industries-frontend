"use client";

import { HiOutlineRocketLaunch } from "react-icons/hi2";
import { brandConfig } from "@/config/appearance/brand.config";

export function OverviewDashboard() {
  return (
    <section className="admin-coming-soon" aria-labelledby="coming-soon-title">
      <div className="admin-coming-soon-card">
        <span className="admin-coming-soon-icon" aria-hidden>
          <HiOutlineRocketLaunch className="h-8 w-8" />
        </span>
        <p className="admin-coming-soon-eyebrow">Overview</p>
        <h1 id="coming-soon-title" className="admin-coming-soon-title">
          Coming soon
        </h1>
        <p className="admin-coming-soon-text">
          We&apos;re building your {brandConfig.companyName} command hub. Analytics, operations, and
          production insights will appear here as modules go live.
        </p>
      </div>
    </section>
  );
}