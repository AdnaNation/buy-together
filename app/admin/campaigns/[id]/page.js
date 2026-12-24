import { notFound, redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import SiteHeader from "@/components/site-header";
import { requireAdmin, campaignToClient } from "@/lib/admin";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";
import AdminCampaignForm from "@/components/admin-campaign-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit campaign | Buy Together" };

export default async function EditCampaignPage({ params }) {
  const { user } = await requireAdmin();
  if (!user) redirect("/dashboard");
  const { id } = await params;
  if (!ObjectId.isValid(id)) notFound();
  const campaigns = await getCollection(COLLECTIONS.campaigns);
  const campaign = await campaigns.findOne({ _id: new ObjectId(id) });
  if (!campaign) notFound();
  return <><SiteHeader/><main className="admin-page admin-editor-page"><AdminCampaignForm initialCampaign={campaignToClient(campaign)}/></main></>;
}
