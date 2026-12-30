import { notFound } from "next/navigation";
import Link from "next/link";
import {
  findWebsiteProductCategory,
  websiteProductCatalog,
  websiteProductSubcategoryHref,
} from "@/config/website/site.config";
import { WebsitePageIntro } from "@/components/website/website-page-intro";

export function generateStaticParams() {
  return websiteProductCatalog.map((category) => ({ category: category.slug }));
}

export default async function ProductCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const categoryMeta = findWebsiteProductCategory(category);

  if (!categoryMeta) notFound();

  return (
    <>
      <WebsitePageIntro
        title={categoryMeta.label}
        lead={`Explore Hakimi Industries ${categoryMeta.label.toLowerCase()} for industrial and OEM supply programmes.`}
      />
      <section className="website-page-body">
        <div className="website-page-body__inner">
          <ul className="website-product-links">
            {categoryMeta.subcategories.map((subcategory) => (
              <li key={subcategory.slug}>
                <Link
                  href={websiteProductSubcategoryHref(categoryMeta.slug, subcategory.slug)}
                  className="website-product-links__link"
                >
                  {subcategory.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}