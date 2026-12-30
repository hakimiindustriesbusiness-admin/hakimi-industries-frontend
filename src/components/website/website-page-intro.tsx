interface WebsitePageIntroProps {
  title: string;
  lead?: string;
}

export function WebsitePageIntro({ title, lead }: WebsitePageIntroProps) {
  return (
    <section className="website-page-intro">
      <div className="website-page-intro__inner">
        <h1 className="website-page-intro__title">{title}</h1>
        {lead ? <p className="website-page-intro__lead">{lead}</p> : null}
      </div>
    </section>
  );
}