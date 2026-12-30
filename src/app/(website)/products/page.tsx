import Link from "next/link";
import {
  websiteProductCatalog,
  websiteProductCategoryHref,
} from "@/config/website/site.config";
import { WebsitePageIntro } from "@/components/website/website-page-intro";

export default function ProductsPage() {
  return (
    <>
      <WebsitePageIntro
        title="Products"
        lead="Industrial screws, bolts, nuts, washers, and anchors for demanding applications."
      />
      <section className="website-page-body">
        <div className="website-page-body__inner">
          <ul className="website-product-links">
            {websiteProductCatalog.map((category) => (
              <li key={category.slug}>
                <Link
                  href={websiteProductCategoryHref(category.slug)}
                  className="website-product-links__link"
                >
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}