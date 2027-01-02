import { redirect } from "next/navigation";
import { adminRoutes } from "@/config/admin-routes.config";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

type LegacyProductCatalogDetailPageProps = {
  params: Promise<{ productId: string }>;
};

export default async function LegacyProductCatalogDetailPage({
  params,
}: LegacyProductCatalogDetailPageProps) {
  const { productId } = await params;
  redirect(adminRoutes.productView(productId));
}