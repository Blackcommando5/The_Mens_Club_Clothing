import { AdminMarketingClient } from "@/components/admin/AdminMarketingClient";

export default async function AdminMarketingPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const sp = await searchParams;
  const initialTab =
    sp.tab === "settings"
      ? "SETTINGS & AUDIT LOGS"
      : sp.tab === "staff"
        ? "STAFF & PERMISSIONS"
        : "MARKETING & CMS";

  return <AdminMarketingClient initialTab={initialTab} />;
}
