import Link from "next/link";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { ArrowUpRight, BriefcaseBusiness, Package, ShoppingBag, UserRound } from "lucide-react";
import SiteHeader from "@/components/site-header";
import { getSession } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your dashboard | Buy Together" };

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const users = await getCollection(COLLECTIONS.users);
  const ordersCollection = await getCollection(COLLECTIONS.orders);
  const currentUser = await users.findOne({ _id: new ObjectId(session.id) }, { projection: { role: 1 } });
  const orderCount = await ordersCollection.countDocuments({ userId: new ObjectId(session.id) });
  let businessName = null;
  if (session.accountType === "business") {
    const profiles = await getCollection(COLLECTIONS.businessProfiles);
    const profile = await profiles.findOne(
      { userId: new ObjectId(session.id) },
      { projection: { businessName: 1 } }
    );
    businessName = profile?.businessName || null;
  }

  return (
    <>
      <SiteHeader />
      <main className="dashboard-page">
        <div className="dashboard-welcome">
          <div>
            <p className="eyebrow">YOUR BUY TOGETHER ACCOUNT</p>
            <h1>Welcome, {session.name?.split(" ")[0] || "there"}.</h1>
            <p>Track your group purchases and keep your account details up to date.</p>
          </div>
          {currentUser?.role === "admin" && <Link href="/admin" className="account-pill">Admin panel <ArrowUpRight size={15}/></Link>}
          <span className="account-pill">{session.accountType === "business" ? <BriefcaseBusiness size={15} /> : <UserRound size={15} />}{session.accountType === "business" ? "Business account" : "Individual account"}</span>
        </div>

        <div className="dashboard-grid">
          <section className="dashboard-panel dashboard-main-panel">
            <div className="dashboard-panel-icon"><ShoppingBag size={21} /></div>
            <h2>Your group purchases</h2>
            <p>{orderCount ? `You have joined ${orderCount} group purchase${orderCount === 1 ? "" : "s"}. Track their progress and review order details.` : "You have not joined a campaign yet. Explore current group buys and join when a product fits your needs."}</p>
            <Link href="/campaigns" className="dashboard-action">Explore campaigns <ArrowUpRight size={16} /></Link>
          </section>
          <section className="dashboard-panel">
            <div className="dashboard-panel-icon"><Package size={21} /></div>
            <h2>Orders & payments</h2>
            <p>Review your reservations, quantities, estimated totals and admin review status.</p>
            <Link href="/dashboard/orders" className="dashboard-action">View {orderCount ? `${orderCount} order${orderCount === 1 ? "" : "s"}` : "orders"} <ArrowUpRight size={16} /></Link>
          </section>
          <section className="dashboard-panel">
            <div className="dashboard-panel-icon">{session.accountType === "business" ? <BriefcaseBusiness size={21} /> : <UserRound size={21} />}</div>
            <h2>Account profile</h2>
            <p><strong>{session.name}</strong><br />{session.email}</p>
            {businessName && <p>Business: <strong>{businessName}</strong></p>}
            <span className="dashboard-muted">Profile created · {session.accountType}</span>
          </section>
        </div>
        <p className="dashboard-footnote">Campaign reservations and manual deposit submissions are visible in your order history. Deposits remain pending until an administrator verifies them. Business verification and final import settlement will be added in later stages.</p>
      </main>
    </>
  );
}
