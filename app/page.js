import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Boxes,
  Clock3,
  PackageCheck,
  ShieldCheck,
  Ship,
  ShoppingBag,
  Users
} from "lucide-react";

const campaigns = [
  {
    name: "Portable mini blender",
    category: "Home & kitchen",
    price: "৳ 1,250",
    oldPrice: "৳ 1,690",
    joined: 68,
    target: 100,
    days: 8,
    image:
      "https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=900&q=85",
    tag: "Popular"
  },
  {
    name: "Wireless Bluetooth speaker",
    category: "Electronics",
    price: "৳ 890",
    oldPrice: "৳ 1,190",
    joined: 82,
    target: 100,
    days: 5,
    image:
      "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&w=900&q=85",
    tag: "Almost full"
  },
  {
    name: "Minimal everyday backpack",
    category: "Fashion & accessories",
    price: "৳ 1,450",
    oldPrice: "৳ 1,850",
    joined: 43,
    target: 100,
    days: 12,
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85",
    tag: "New campaign"
  }
];

const categories = [
  ["Electronics", "Useful tech and everyday gadgets", "⌁"],
  ["Home & kitchen", "Make everyday living easier", "⌂"],
  ["Fashion", "Accessories and daily essentials", "◇"],
  ["Business supplies", "Source smarter for your shop", "▦"]
];

function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink/5 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-forest text-white">
            <Boxes size={21} />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-ink">
            buy<span className="text-forest">together</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-semibold text-ink/65 md:flex">
          <a href="#campaigns" className="transition hover:text-forest">Explore campaigns</a>
          <a href="#how-it-works" className="transition hover:text-forest">How it works</a>
          <a href="#business" className="transition hover:text-forest">For businesses</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="hidden rounded-full px-4 py-2.5 text-sm font-bold text-ink hover:bg-canvas sm:inline-flex">Log in</Link>
          <Link href="/register" className="rounded-full bg-forest px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-ink">Join a group</Link>
        </div>
      </div>
    </header>
  );
}

function CampaignCard({ campaign }) {
  const progress = Math.round((campaign.joined / campaign.target) * 100);
  return (
    <article className="group overflow-hidden rounded-3xl border border-ink/5 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-56 overflow-hidden bg-mint">
        <img src={campaign.image} alt={campaign.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-forest shadow-sm">{campaign.tag}</span>
        <span className="absolute bottom-4 right-4 rounded-full bg-ink/85 px-3 py-1.5 text-xs font-semibold text-white">{campaign.category}</span>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-extrabold text-ink">{campaign.name}</h3>
        <div className="mt-3 flex items-end gap-2">
          <span className="text-2xl font-black tracking-tight text-forest">{campaign.price}</span>
          <span className="pb-1 text-sm text-ink/35 line-through">{campaign.oldPrice}</span>
          <span className="ml-auto rounded-full bg-mint px-2.5 py-1 text-xs font-bold text-forest">Group price</span>
        </div>
        <div className="mt-5 flex items-center justify-between text-xs font-semibold text-ink/55">
          <span>{campaign.joined} joined</span>
          <span>{campaign.target} needed</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-canvas">
          <div className="h-full rounded-full bg-forest" style={{ width: progress + "%" }} />
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-ink/50">
          <span className="flex items-center gap-1"><Users size={14} /> {progress}% filled</span>
          <span className="flex items-center gap-1"><Clock3 size={14} /> {campaign.days} days left</span>
        </div>
        <Link href="/campaigns" className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-bold text-white transition hover:bg-forest">
          View campaign <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Header />
      <section className="relative overflow-hidden bg-[#edf4ed]">
        <div className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full bg-[#d6e9d9] blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:py-24 lg:grid-cols-[1.02fr_.98fr] lg:px-8">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white/70 px-4 py-2 text-xs font-extrabold uppercase tracking-[.13em] text-forest">
              <span className="h-2 w-2 rounded-full bg-forest" /> A smarter way to import
            </span>
            <h1 className="mt-7 max-w-2xl text-5xl font-black leading-[1.08] tracking-[-.055em] text-ink sm:text-6xl lg:text-7xl">
              Big orders.<br /> <span className="text-forest">Smaller costs.</span><br />Together.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-ink/65 sm:text-lg">
              Join people and businesses to buy in bulk, share the importing journey, and unlock better prices without ordering alone.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/campaigns" className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-forest/15 transition hover:bg-ink">
                Explore group deals <ArrowRight size={17} />
              </Link>
              <a href="#how-it-works" className="rounded-full border border-ink/15 bg-white/70 px-6 py-3.5 text-sm font-bold text-ink transition hover:bg-white">How it works</a>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold text-ink/55">
              <span className="flex items-center gap-2"><ShieldCheck size={17} className="text-forest" /> Transparent costs</span>
              <span className="flex items-center gap-2"><PackageCheck size={17} className="text-forest" /> Managed importing</span>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-5 rounded-[2.5rem] bg-white/55 blur-xl" />
            <div className="relative overflow-hidden rounded-[2rem] border-8 border-white shadow-2xl">
              <img src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1400&q=90" alt="Organized international shipping and warehouse cartons" className="h-[420px] w-full object-cover sm:h-[520px]" />
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/60 bg-white/90 p-4 shadow-xl backdrop-blur">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-ink/45">COMMUNITY BUYING POWER</p>
                    <p className="mt-1 text-lg font-extrabold text-ink">One group, one bigger order.</p>
                  </div>
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-mint text-forest"><Users size={22} /></span>
                </div>
                <div className="mt-3 flex -space-x-2">
                  {["A", "S", "R", "M", "+"].map((letter, index) => <span key={index} className="grid h-8 w-8 place-items-center rounded-full border-2 border-white bg-forest text-xs font-bold text-white">{letter}</span>)}
                  <span className="ml-4 self-center text-xs font-semibold text-ink/55">People buying better, together</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="grid gap-4 rounded-3xl border border-ink/5 bg-white p-6 shadow-soft sm:grid-cols-3 sm:p-8">
          {[
            [ShoppingBag, "Small quantities", "Order only what you need."],
            [Ship, "Consolidated imports", "Combine demand into bulk orders."],
            [BadgeCheck, "Clear cost breakdown", "Know what you are paying for."]
          ].map(([Icon, title, description]) => <div key={title} className="flex items-start gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-mint text-forest"><Icon size={21} /></span><div><h3 className="font-extrabold text-ink">{title}</h3><p className="mt-1 text-sm leading-6 text-ink/55">{description}</p></div></div>)}
        </div>
      </section>

      <section id="campaigns" className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div><p className="text-xs font-extrabold uppercase tracking-[.18em] text-forest">Join the movement</p><h2 className="mt-3 text-3xl font-black tracking-tight text-ink sm:text-4xl">Groups worth joining</h2><p className="mt-3 max-w-xl text-sm leading-7 text-ink/55">Explore sample campaigns and see how group buying brings people together.</p></div>
          <Link href="/campaigns" className="inline-flex items-center gap-2 text-sm font-extrabold text-forest hover:text-ink">Browse all campaigns <ArrowRight size={16} /></Link>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{campaigns.map(campaign => <CampaignCard key={campaign.name} campaign={campaign} />)}</div>
        <p className="mt-5 text-xs text-ink/40">Illustrative campaign examples. Prices, quantities and progress are demonstration data, not live offers.</p>
      </section>

      <section id="how-it-works" className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-forest">Simple by design</p><h2 className="mt-3 text-3xl font-black tracking-tight text-ink sm:text-4xl">How buying together works</h2><p className="mt-4 text-sm leading-7 text-ink/55">A clear journey from joining a group to receiving your order.</p></div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              ["01", "Choose a product", "Find a campaign, check its estimated costs and choose your quantity."],
              ["02", "Reach the group goal", "More buyers join until the combined order reaches its minimum quantity."],
              ["03", "We manage the import", "We coordinate sourcing, shipping, receiving and delivery updates."]
            ].map(([number, title, description]) => <div key={number} className="rounded-3xl border border-ink/5 bg-canvas p-7"><span className="text-sm font-black text-forest">{number}</span><h3 className="mt-5 text-xl font-extrabold text-ink">{title}</h3><p className="mt-3 text-sm leading-7 text-ink/55">{description}</p></div>)}
          </div>
        </div>
      </section>

      <section id="business" className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] bg-ink px-7 py-10 text-white sm:px-12 sm:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div><p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#a9d9b7]">For growing businesses</p><h2 className="mt-4 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">Source smarter for your shop.</h2><p className="mt-4 max-w-xl text-sm leading-7 text-white/60">Buy larger quantities with a community, access business-friendly order options, and keep your purchasing organized.</p></div>
            <Link href="/register?type=business" className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-extrabold text-ink transition hover:bg-mint">Create business account <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-ink/5 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-ink/45 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <span className="font-extrabold text-ink">buy<span className="text-forest">together</span></span>
          <span>Group buying, made more accessible.</span>
          <span>© {new Date().getFullYear()} Buy Together. All rights reserved.</span>
        </div>
      </footer>
    </main>
  );
}
