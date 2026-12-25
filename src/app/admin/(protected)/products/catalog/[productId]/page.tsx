import { redirect } from "next/navigation";
import { adminRoutes } from "@/config/admin-routes.config";

type LegacyProductCatalogDetailPageProps = {
  params: Promise<{ productId: string }>;
};

export default async function LegacyProductCatalogDetailPage({
  params,
}: LegacyProductCatalogDetailPageProps) {
  const { productId } = await params;
  redirect(adminRoutes.productView(productId));
}