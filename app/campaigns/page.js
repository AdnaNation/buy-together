import SiteHeader from "../../components/site-header";
import CampaignCard from "../../components/campaign-card";
import { ArrowUpRight } from "lucide-react";

const campaigns = [
  { slug: "portable-mini-blender", name: "Portable mini blender", category: "Home & kitchen", price: "৳ 1,250", oldPrice: "৳ 1,690", joined: 68, target: 100, days: 8, image: "https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=900&q=85", tag: "Popular" },
  { slug: "wireless-bluetooth-speaker", name: "Wireless Bluetooth speaker", category: "Electronics", price: "৳ 890", oldPrice: "৳ 1,190", joined: 82, target: 100, days: 5, image: "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&w=900&q=85", tag: "Almost full" },
  { slug: "minimal-everyday-backpack", name: "Minimal everyday backpack", category: "Fashion & accessories", price: "৳ 1,450", oldPrice: "৳ 1,850", joined: 43, target: 100, days: 12, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85", tag: "New campaign" },
];

export default function CampaignsPage() {
  return <>
    <SiteHeader />
    <main className="campaigns-page">
      <section className="campaigns-intro">
        <p className="eyebrow">DISCOVER TOGETHER</p>
        <h1>Group buying campaigns</h1>
        <p>Join an open group order and help the community reach supplier minimum quantities. Campaigns below are preview examples while the live ordering system is being built.</p>
      </section>
      <div className="campaigns-toolbar"><span><strong>{campaigns.length} campaigns</strong> · Preview catalogue</span><span>Sort: Featured <ArrowUpRight size={13}/></span></div>
      <div className="campaigns-grid">{campaigns.map((campaign) => <CampaignCard key={campaign.name} campaign={campaign} />)}</div>
      <p className="campaigns-disclaimer">Illustrative products, prices, participant counts and deadlines only. No orders or payments can be placed yet.</p>
    </main>
  </>;
}
