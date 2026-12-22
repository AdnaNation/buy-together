import { redirect } from "next/navigation";
import SiteHeader from "@/components/site-header";
import { requireAdmin } from "@/lib/admin";
import AdminCampaignForm from "@/components/admin-campaign-form";

export const metadata = { title: "New campaign | Buy Together" };

export default async function NewCampaignPage() {
  const { user } = await requireAdmin();
  if (!user) redirect("/dashboard");
  return <><SiteHeader/><main className="admin-page admin-editor-page"><AdminCampaignForm/></main></>;
}
