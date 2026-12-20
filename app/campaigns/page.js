import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock3, Users } from "lucide-react";

const items = [
  { name: "Portable mini blender", category: "Home & kitchen", price: "৳ 1,250", joined: 68, target: 100, days: 8, image: "https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=900&q=85" },
  { name: "Wireless Bluetooth speaker", category: "Electronics", price: "৳ 890", joined: 82, target: 100, days: 5, image: "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&w=900&q=85" },
  { name: "Minimal everyday backpack", category: "Fashion & accessories", price: "৳ 1,450", joined: 43, target: 100, days: 12, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85" }
];

export default function CampaignsPage() {
  return (
    <main className="min-h-screen bg-canvas">
      <header className="border-b border-ink/5 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <Link href="/" className="text-lg font-black text-ink">buy<span className="text-forest">together</span></Link>
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-ink/60 hover:text-forest"><ArrowLeft size={16}/> Back home</Link>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-forest">Discover together</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-ink">Group buying campaigns</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-ink/60">Explore demonstration campaigns. Live ordering and payment will be introduced in a later development phase.</p>
        <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map(item => {
            const progress = Math.round(item.joined / item.target * 100);
            return <article key={item.name} className="overflow-hidden rounded-3xl border border-ink/5 bg-white shadow-soft">
              <img src={item.image} alt={item.name} className="h-56 w-full object-cover"/>
              <div className="p-5">
                <p className="text-xs font-bold text-forest">{item.category}</p>
                <h2 className="mt-2 text-xl font-extrabold text-ink">{item.name}</h2>
                <p className="mt-3 text-2xl font-black text-forest">{item.price}</p>
                <div className="mt-5 flex justify-between text-xs font-semibold text-ink/55"><span>{item.joined} joined</span><span>{item.target} target</span></div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-canvas"><div className="h-full rounded-full bg-forest" style={{width: progress + "%"}}/></div>
                <div className="mt-3 flex items-center justify-between text-xs text-ink/50"><span className="flex items-center gap-1"><Users size={14}/>{progress}% filled</span><span className="flex items-center gap-1"><Clock3 size={14}/>{item.days} days left</span></div>
                <span className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-bold text-white">Campaign details coming next <ArrowRight size={15}/></span>
              </div>
            </article>;
          })}
        </div>
        <p className="mt-6 text-xs text-ink/40">All products, prices and progress figures on this preview are illustrative only.</p>
      </section>
    </main>
  );
}
