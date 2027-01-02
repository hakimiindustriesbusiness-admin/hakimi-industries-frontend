interface WebsitePageIntroProps {
  title: string;
  lead?: string;
  /** Privacy / terms pages: full-width lead aligned with policy list */
  variant?: "default" | "legal";
}

export function WebsitePageIntro({ title, lead, variant = "default" }: WebsitePageIntroProps) {
  return (
    <section
      className={variant === "legal" ? "website-page-intro website-page-intro--legal" : "website-page-intro"}
    >
      <div className="website-page-intro__inner">
        <h1 className="website-page-intro__title">{title}</h1>
        {lead ? <p className="website-page-intro__lead">{lead}</p> : null}
      </div>
    </section>
  );
}