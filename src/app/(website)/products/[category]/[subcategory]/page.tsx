import { notFound } from "next/navigation";
import {
  findWebsiteProductSubcategory,
  websiteProductCatalog,
} from "@/config/website/site.config";
import { WebsitePageIntro } from "@/components/website/website-page-intro";

export function generateStaticParams() {
  return websiteProductCatalog.flatMap((category) =>
    category.subcategories.map((subcategory) => ({
      category: category.slug,
      subcategory: subcategory.slug,
    })),
  );
}

export default async function ProductSubcategoryPage({
  params,
}: {
  params: Promise<{ category: string; subcategory: string }>;
}) {
  const { category, subcategory } = await params;
  const match = findWebsiteProductSubcategory(category, subcategory);

  if (!match) notFound();

  const { category: categoryMeta, subcategory: subcategoryMeta } = match;

  return (
    <WebsitePageIntro
      title={subcategoryMeta.label}
      lead={`${subcategoryMeta.label} under ${categoryMeta.label} — industrial supply from Hakimi Industries.`}
    />
  );
}