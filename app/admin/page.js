import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, Package, Clock3, CirclePause, CheckCircle2, Pencil } from "lucide-react";
import SiteHeader from "@/components/site-header";
import { requireAdmin, campaignToClient } from "@/lib/admin";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";
import AdminCampaignStatus from "@/components/admin-campaign-status";
import { Activity } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin | Buy Together" };

export default async function AdminPage() {
  const { user } = await requireAdmin();
  if (!user) redirect("/dashboard");
  const collection = await getCollection(COLLECTIONS.campaigns);
  const campaigns = (await collection.find({}).sort({ updatedAt: -1 }).limit(200).toArray()).map(campaignToClient);
  const count = (status) => campaigns.filter((item) => item.status === status).length;
  return <>
    <SiteHeader />
    <main className="admin-page">
      <div className="admin-topline"><div><p className="eyebrow">PLATFORM CONTROL</p><h1>Campaign management</h1><p>Manage product offers, supplier targets and campaign visibility.</p></div><div className="admin-top-actions"><Link className="button-secondary" href="/admin/orders">Manage orders</Link><Link className="button-secondary" href="/admin/payments">Verify payments</Link><Link className="button-secondary" href="/admin/finance">Finance & refunds</Link><Link className="button-secondary" href="/admin/suppliers">Suppliers</Link><Link className="button-secondary" href="/admin/procurement">Purchase orders</Link><Link className="button-secondary" href="/admin/imports">Import batches</Link><Link className="button-secondary" href="/admin/warehouse">Warehouse</Link><Link className="button-secondary" href="/admin/deliveries">Deliveries</Link><Link className="button-secondary" href="/admin/activity"><Activity size={15}/> Activity log</Link><Link className="button-primary" href="/admin/campaigns/new"><Plus size={17}/> New campaign</Link></div></div>
      <div className="admin-stats">
        <article><Package/><span>Total campaigns</span><strong>{campaigns.length}</strong></article>
        <article><CheckCircle2/><span>Published</span><strong>{count("published")}</strong></article>
        <article><Clock3/><span>Draft</span><strong>{count("draft")}</strong></article>
        <article><CirclePause/><span>Paused</span><strong>{count("paused")}</strong></article>
      </div>
      <section className="admin-table-panel"><div className="admin-table-heading"><h2>All campaigns</h2><span>{campaigns.length} records</span></div>
        {campaigns.length ? <div className="admin-campaign-list">{campaigns.map((campaign) => <article className="admin-campaign-row" key={campaign._id}><div className="admin-campaign-info"><strong>{campaign.name}</strong><span>{campaign.category} · MOQ {campaign.moq} · ৳{Number(campaign.price).toLocaleString("en-BD")}</span></div><span className={"admin-status status-" + campaign.status}>{campaign.status}</span><Link href={"/admin/campaigns/" + campaign._id} className="admin-edit-link"><Pencil size={15}/> Edit</Link><AdminCampaignStatus campaignId={campaign._id} status={campaign.status}/></article>)}</div> : <div className="admin-empty"><Package size={28}/><h3>No campaigns created yet</h3><p>Create your first product campaign to publish it on the storefront.</p><Link href="/admin/campaigns/new" className="button-primary"><Plus size={16}/> Create campaign</Link></div>}
      </section>
      <p className="admin-note">Campaign publication and customer reservations are managed separately. Customer-submitted deposits require manual verification under Verify payments.</p>
    </main>
  </>;
}
