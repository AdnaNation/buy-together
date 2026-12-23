import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ClipboardList } from "lucide-react";
import SiteHeader from "@/components/site-header";
import { requireAdmin } from "@/lib/admin";
import AdminOrdersTable from "@/components/admin-orders-table";
import AdminCampaignReadiness from "@/components/admin-campaign-readiness";

export const dynamic = "force-dynamic";
export const metadata = { title: "Manage orders | Buy Together" };

export default async function AdminOrdersPage() {
  const { user } = await requireAdmin();
  if (!user) redirect("/dashboard");
  return <><SiteHeader/><main className="admin-page">
    <Link href="/admin" className="orders-back"><ArrowLeft size={15}/> Campaign management</Link>
    <div className="admin-topline"><div><p className="eyebrow">PLATFORM CONTROL</p><h1>Group purchase orders</h1><p>Review customer reservations and confirm or cancel individual orders.</p></div><ClipboardList size={30}/></div>
    <AdminCampaignReadiness/>
    <AdminOrdersTable/>
    <p className="admin-note">Confirming an order here records an admin review only. It does not pay a supplier or initiate an import. Customer payments are not enabled yet.</p>
  </main></>;
}
