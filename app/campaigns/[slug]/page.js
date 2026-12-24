import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock3, Info, PackageCheck, ShieldCheck, Users } from "lucide-react";
import SiteHeader from "../../../components/site-header";
import { getPublishedCampaignBySlug } from "@/lib/public-campaigns";
import { getSession } from "@/lib/auth";
import CampaignJoinForm from "@/components/campaign-join-form";

const campaigns = {
  "portable-mini-blender": { name: "Portable mini blender", category: "Home & kitchen", price: "৳ 1,250", oldPrice: "৳ 1,690", joined: 68, target: 100, days: 8, image: "https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=1400&q=90", summary: "A compact rechargeable blender for smoothies, shakes and everyday use.", estimatedProduct: "৳ 950", estimatedImport: "৳ 180", estimatedService: "৳ 120" },
  "wireless-bluetooth-speaker": { name: "Wireless Bluetooth speaker", category: "Electronics", price: "৳ 890", oldPrice: "৳ 1,190", joined: 82, target: 100, days: 5, image: "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&w=1400&q=90", summary: "A portable wireless speaker for music at home and on the move.", estimatedProduct: "৳ 650", estimatedImport: "৳ 150", estimatedService: "৳ 90" },
  "minimal-everyday-backpack": { name: "Minimal everyday backpack", category: "Fashion & accessories", price: "৳ 1,450", oldPrice: "৳ 1,850", joined: 43, target: 100, days: 12, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1400&q=90", summary: "A versatile everyday backpack for commuting, study and travel.", estimatedProduct: "৳ 1,100", estimatedImport: "৳ 220", estimatedService: "৳ 130" },
};

export const dynamic = "force-dynamic";

export default async function CampaignDetailPage({ params }) {
  const { slug } = await params;
  let campaign = campaigns[slug];
  let live = false;
  let campaignId = null;
  let maxQuantity = 0;
  try {
    const record = await getPublishedCampaignBySlug(slug);
    if (record) {
      live = true;
      campaignId = String(record._id);
      maxQuantity = Number(record.maxQuantity || 0);
      campaign = { name: record.name, category: record.category, price: "৳ " + Number(record.price).toLocaleString("en-BD"), oldPrice: "", joined: Number(record.quantityCommitted || 0), target: Number(record.moq), days: Math.max(0, Math.ceil((new Date(record.deadline).getTime() - Date.now()) / 86400000)), image: record.image || "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1400&q=90", summary: record.description, estimatedProduct: "To be confirmed", estimatedImport: "To be confirmed", estimatedService: "Included in estimate" };
    }
  } catch (error) { console.error("Could not load campaign:", error); }
  if (!campaign) notFound();
  const progress = Math.min(100, Math.round(campaign.joined / campaign.target * 100));
  const session = await getSession();

  return <>
    <SiteHeader />
    <main className="campaign-detail-page">
      <Link href="/campaigns" className="detail-back"><ArrowLeft size={15}/> All campaigns</Link>
      <div className="detail-layout">
        <div className="detail-main">
          <div className="detail-image"><img src={campaign.image} alt={campaign.name}/><span>{campaign.category}</span></div>
          <p className="eyebrow detail-eyebrow">{live ? "LIVE GROUP BUYING CAMPAIGN" : "GROUP BUYING CAMPAIGN"}</p>
          <h1>{campaign.name}</h1>
          <p className="detail-summary">{campaign.summary}</p>
          <section className="detail-info-panel"><h2>How this group order works</h2><p>Participants combine their quantities to reach a supplier's minimum order. Once the campaign target is reached, the platform reviews and confirms the supplier order before importing.</p><div className="detail-assurances"><span><ShieldCheck size={16}/> Transparent cost updates</span><span><PackageCheck size={16}/> Managed import coordination</span></div></section>
        </div>
        <aside className="detail-sidebar">
          <div className="detail-price-card">
            <p className="eyebrow">ESTIMATED GROUP PRICE</p><strong className="detail-price">{campaign.price}</strong><del>{campaign.oldPrice}</del>
            <div className="detail-progress-heading"><span>Group progress</span><b>{progress}%</b></div>
            <div className="progress-track"><span style={{width: progress + "%"}}/></div>
            <div className="detail-stats"><span><Users size={15}/>{campaign.joined} {live ? "units committed" : "joined"}</span><span><Clock3 size={15}/>{campaign.days} days left</span></div>
            <div className="detail-target"><span>Supplier quantity target</span><strong>{campaign.target} units</strong></div>
            {live && campaignId ? <CampaignJoinForm campaignId={campaignId} unitPrice={Number(String(campaign.price).replace(/[^0-9.]/g, ""))} maxQuantity={maxQuantity} committed={campaign.joined} loginRequired={!session}/> : <><button className="detail-disabled-button" disabled>Demo campaign only</button><p className="detail-disabled-note">Only admin-published campaigns accept group orders.</p></>}
          </div>
          <div className="cost-card"><h2>{live ? "Price information" : "Estimated price breakdown"}</h2><p>{live ? "Admin-published estimated unit price" : "Illustrative per-unit estimate"}</p>{live ? <div><span>Cost breakdown</span><strong>Not published yet</strong></div> : <><div><span>Product estimate</span><strong>{campaign.estimatedProduct}</strong></div><div><span>Import & logistics</span><strong>{campaign.estimatedImport}</strong></div><div><span>Platform service</span><strong>{campaign.estimatedService}</strong></div></>}<div className="cost-total"><span>Estimated total</span><strong>{campaign.price}</strong></div><small><Info size={13}/> Final costs may change after supplier confirmation and freight reconciliation. Any approved change must be shown before final settlement.</small></div>
        </aside>
      </div>
      <p className="campaign-detail-disclaimer">{live ? "This is an admin-published campaign. Joining reserves quantity only. Deposit submission becomes available after an admin confirms your order." : "Demo campaign only. The product, prices, target, progress and cost breakdown are sample data, not a live offer."}</p>
    </main>
  </>;
}
