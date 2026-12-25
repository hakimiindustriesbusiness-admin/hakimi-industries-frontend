"use client";

import { AdminListPage } from "@/components/shared/admin-list-page";
import { AdminListTablePanel } from "@/components/shared/admin-list-table-panel";
import { EmptyState } from "@/components/ui/empty-state";

interface SalesPlaceholderDirectoryProps {
  title: string;
  description: string;
}

export function SalesPlaceholderDirectory({ title, description }: SalesPlaceholderDirectoryProps) {
  return (
    <AdminListPage title={title} description={description}>
      <AdminListTablePanel>
        <EmptyState title="Coming soon" description={`${title} will be available in a future update.`} />
      </AdminListTablePanel>
    </AdminListPage>
  );
}