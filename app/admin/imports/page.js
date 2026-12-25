import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Ship } from "lucide-react";
import SiteHeader from "@/components/site-header";
import { requireAdmin } from "@/lib/admin";
import AdminImportBatchesManager from "@/components/admin-import-batches-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Import tracking | Buy Together" };
export default async function AdminImportsPage(){
 const {user}=await requireAdmin();if(!user)redirect("/dashboard");
 return <><SiteHeader/><main className="admin-page">
  <Link href="/admin" className="orders-back"><ArrowLeft size={15}/> Admin dashboard</Link>
  <div className="admin-topline"><div><p className="eyebrow">LOGISTICS OPERATIONS</p><h1>Import batches</h1><p>Track freight, customs stages, delivery milestones and import costs.</p></div><Ship size={30}/></div>
  <AdminImportBatchesManager/>
  <p className="admin-note">Cost entries are internal estimates/records in BDT, not customs assessments or official invoices. Work with a licensed importer and freight forwarder for declarations, permits, taxes and clearance.</p>
 </main></>;
}
