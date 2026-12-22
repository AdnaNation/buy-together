import Link from "next/link";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { ArrowUpRight, BriefcaseBusiness, Package, ShoppingBag, UserRound } from "lucide-react";
import SiteHeader from "@/components/site-header";
import { getSession } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";

export const metadata = { title: "Your dashboard | Buy Together" };

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const currentUser = await getCollection(COLLECTIONS.users).findOne({ _id: new ObjectId(session.id) }, { projection: { role: 1 } });\n  let businessName = null;
  if (session.accountType === "business") {
    const profile = await getCollection(COLLECTIONS.businessProfiles).findOne(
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
          {currentUser?.role === "admin" && <Link href="/admin" className="account-pill">Admin panel <ArrowUpRight size={15}/></Link>}\n          <span className="account-pill">{session.accountType === "business" ? <BriefcaseBusiness size={15} /> : <UserRound size={15} />}{session.accountType === "business" ? "Business account" : "Individual account"}</span>
        </div>

        <div className="dashboard-grid">
          <section className="dashboard-panel dashboard-main-panel">
            <div className="dashboard-panel-icon"><ShoppingBag size={21} /></div>
            <h2>Your group purchases</h2>
            <p>You have not joined a campaign yet. Explore current group buys and join when a product fits your needs.</p>
            <Link href="/campaigns" className="dashboard-action">Explore campaigns <ArrowUpRight size={16} /></Link>
          </section>
          <section className="dashboard-panel">
            <div className="dashboard-panel-icon"><Package size={21} /></div>
            <h2>Orders & payments</h2>
            <p>Your order and payment history will appear here after you join a live campaign.</p>
            <span className="dashboard-muted">No orders yet</span>
          </section>
          <section className="dashboard-panel">
            <div className="dashboard-panel-icon">{session.accountType === "business" ? <BriefcaseBusiness size={21} /> : <UserRound size={21} />}</div>
            <h2>Account profile</h2>
            <p><strong>{session.name}</strong><br />{session.email}</p>
            {businessName && <p>Business: <strong>{businessName}</strong></p>}
            <span className="dashboard-muted">Profile created · {session.accountType}</span>
          </section>
        </div>
        <p className="dashboard-footnote">This account area is an early foundation. Campaign participation, order history and business verification will be connected in the next development stage.</p>
      </main>
    </>
  );
}
