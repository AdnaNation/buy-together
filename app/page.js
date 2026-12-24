import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Boxes, Check, Globe2, PackageCheck, ShieldCheck, Store, Users } from "lucide-react";
import SiteHeader from "../components/site-header";
import CampaignCard from "../components/campaign-card";
import { getPublishedCampaigns } from "@/lib/public-campaigns";

const campaigns = [
  { slug: "portable-mini-blender", name: "Portable mini blender", category: "Home & kitchen", price: "৳ 1,250", oldPrice: "৳ 1,690", joined: 68, target: 100, days: 8, image: "https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=900&q=85", tag: "Popular" },
  { slug: "wireless-bluetooth-speaker", name: "Wireless Bluetooth speaker", category: "Electronics", price: "৳ 890", oldPrice: "৳ 1,190", joined: 82, target: 100, days: 5, image: "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&w=900&q=85", tag: "Almost full" },
  { slug: "minimal-everyday-backpack", name: "Minimal everyday backpack", category: "Fashion & accessories", price: "৳ 1,450", oldPrice: "৳ 1,850", joined: 43, target: 100, days: 12, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85", tag: "New campaign" },
];
const steps = [
  ["01", "Find your group deal", "Browse products and choose a campaign that matches what you need."],
  ["02", "Join with a deposit", "Reserve your quantity while the community works toward the supplier MOQ."],
  ["03", "We manage the import", "We coordinate sourcing, bulk shipping, customs and warehouse receiving."],
  ["04", "Settle and receive", "Review the final cost breakdown, complete payment and get your order."],
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let liveCampaigns = [];
  try { liveCampaigns = await getPublishedCampaigns(); } catch (error) { console.error("Could not load published campaigns:", error); }
  const featuredCampaigns = liveCampaigns.length ? liveCampaigns.slice(0, 3) : campaigns;
  return <>
    <SiteHeader />
    <main>
      <section className="hero-section">
        <div className="hero-grid-lines" />
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="hero-kicker"><span className="status-dot" /> COLLECTIVE BUYING, MADE SIMPLE</div>
            <h1>Good products.<br /><span>Better prices.</span><br />Bought together.</h1>
            <p>Join a group order, reach supplier minimums together, and make importing more affordable for people and growing businesses in Bangladesh.</p>
            <div className="hero-buttons"><Link href="/campaigns" className="button-primary">Explore group deals <ArrowUpRight size={17} /></Link><Link href="#how-it-works" className="button-secondary">How it works <ArrowRight size={16} /></Link></div>
            <div className="hero-trust"><span><ShieldCheck size={16} /> Clear cost breakdowns</span><span><PackageCheck size={16} /> Managed import process</span></div>
          </div>
          <div className="hero-visual">
            <div className="hero-image-frame"><img src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1400&q=90" alt="Warehouse with organized shipping cartons" /><div className="hero-image-shade" /><div className="hero-image-caption"><span className="caption-icon"><Globe2 size={18} /></span><div><small>ONE COMMUNITY. ONE BIGGER ORDER.</small><strong>Import smarter, together.</strong></div></div></div>
            <div className="floating-stat"><span className="stat-icon"><Users size={18}/></span><div><strong>Many small orders</strong><small>Combined into one bulk order</small></div><BadgeCheck size={19} className="stat-check" /></div>
          </div>
        </div>
        <div className="hero-bottom-rule"><span>BUILT FOR EVERYDAY BUYERS</span><span>AND SMALL BUSINESSES</span><span>MADE FOR BANGLADESH</span></div>
      </section>
      <section className="campaign-section section-shell" id="campaigns">
        <div className="section-heading"><div><p className="eyebrow">JOIN THE NEXT BIG ORDER</p><h2>Open group campaigns</h2><p className="section-description">A few people can start a group. A community can unlock a better deal.</p></div><Link href="/campaigns" className="text-link">View all campaigns <ArrowUpRight size={16}/></Link></div>
        <div className="campaign-grid">{featuredCampaigns.map((campaign) => <CampaignCard key={campaign.slug} campaign={campaign} />)}</div>
        <p className="demo-note">{liveCampaigns.length ? "Live campaigns are admin-published. Prices are estimates; deposits are requested only after admin confirmation." : "Preview only: products, prices and participant counts are illustrative, not live offers."}</p>
      </section>
      <section className="how-section" id="how-it-works"><div className="section-shell">
        <div className="section-heading"><div><p className="eyebrow">SIMPLE FROM START TO DELIVERY</p><h2>How group buying works</h2></div><span className="section-side-note">You choose what to buy.<br/>We coordinate the journey.</span></div>
        <div className="steps-grid">{steps.map(([number,title,description]) => <article className="step-card" key={number}><span className="step-number">{number}</span><h3>{title}</h3><p>{description}</p></article>)}</div>
      </div></section>
      <section className="business-section section-shell" id="business"><div className="business-panel"><div className="business-icon"><Store size={23}/></div><div className="business-copy"><p className="eyebrow">FOR SHOP OWNERS & RESELLERS</p><h2>Buying for your business?</h2><p>Bring your regular stock needs together with other businesses. Access bulk sourcing without managing the import process alone.</p></div><Link href="/register" className="button-light">Create a business account <ArrowUpRight size={17}/></Link></div></section>
      <section className="promise-section section-shell"><div><p className="eyebrow">A MORE TRANSPARENT WAY TO IMPORT</p><h2>Know what goes into your order.</h2></div><div className="promise-list"><p><Check size={17}/> Estimated product and shipping costs</p><p><Check size={17}/> Campaign target and deadline visibility</p><p><Check size={17}/> Final cost reconciliation before settlement</p></div></section>
    </main>
    <footer className="site-footer"><div className="footer-inner"><Link href="/" className="brand-mark"><span className="brand-icon"><Boxes size={18}/></span><span>buy<span className="brand-accent">together</span></span></Link><p>Collective buying for a smarter way to import.</p><span>© {new Date().getFullYear()} Buy Together</span></div></footer>
  </>;
}
