"use client";

export function QuotationLinePanelMainHead({ title }: { title: string }) {
  return (
    <header className="admin-quotation-line-pricing-panel__header">
      <h2 className="admin-quotation-line-pricing-panel__title">{title}</h2>
    </header>
  );
}

export function QuotationLinePanelSectionHead({ id, title }: { id?: string; title: string }) {
  return (
    <h3 id={id} className="admin-quotation-line-pricing-panel__section-title">
      {title}
    </h3>
  );
}