import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Activity } from "lucide-react";
import SiteHeader from "@/components/site-header";
import { requireAdmin } from "@/lib/admin";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin activity | Buy Together" };

export default async function AdminActivityPage() {
  const { user } = await requireAdmin();
  if (!user) redirect("/dashboard");
  const collection = await getCollection(COLLECTIONS.auditLogs);
  const entries = await collection.find({}).sort({ createdAt: -1 }).limit(300).toArray();
  return <><SiteHeader /><main className="admin-page">
    <Link href="/admin" className="orders-back"><ArrowLeft size={15} /> Admin dashboard</Link>
    <div className="admin-topline"><div><p className="eyebrow">PLATFORM CONTROL</p><h1>Admin activity log</h1><p>Review a chronological record of important administrative actions.</p></div><Activity size={30} /></div>
    <section className="admin-table-panel audit-panel">
      <div className="admin-table-heading"><h2>Recent activity</h2><span>{entries.length} records · latest 300</span></div>
      {entries.length ? <div className="audit-list">{entries.map((entry) => <article className="audit-row" key={String(entry._id)}>
        <div className="audit-icon"><Activity size={16} /></div>
        <div className="audit-content"><strong>{entry.summary}</strong><span>{entry.adminName}{entry.adminEmail ? " · " + entry.adminEmail : ""}</span><small>{entry.entityType}{entry.entityId ? " · " + entry.entityId : ""}</small></div>
        <time dateTime={entry.createdAt?.toISOString?.() || ""}>{entry.createdAt ? new Date(entry.createdAt).toLocaleString("en-BD", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" }) : "—"}</time>
      </article>)}</div> : <p className="audit-empty">No administrative actions have been recorded yet. New supported actions will appear here.</p>}
    </section>
    <p className="admin-note">The log is an operational trace, not a tamper-proof compliance ledger. It records supported actions from this release onward and does not backfill earlier activity.</p>
  </main></>;
}
