import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ClipboardList } from "lucide-react";
import SiteHeader from "@/components/site-header";
import { requireAdmin } from "@/lib/admin";
import AdminPurchaseOrdersManager from "@/components/admin-purchase-orders-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Purchase orders | Buy Together" };
export default async function AdminProcurementPage(){
 const {user}=await requireAdmin();if(!user)redirect("/dashboard");
 return <><SiteHeader/><main className="admin-page">
  <Link href="/admin" className="orders-back"><ArrowLeft size={15}/> Admin dashboard</Link>
  <div className="admin-topline"><div><p className="eyebrow">SUPPLIER PROCUREMENT</p><h1>Purchase orders</h1><p>Create and track supplier purchase orders for MOQ-approved campaigns.</p></div><ClipboardList size={30}/></div>
  <AdminPurchaseOrdersManager/>
  <p className="admin-note">This is an internal PO tracker. It does not email suppliers, transmit orders, initiate deposits or record a supplier payment automatically.</p>
 </main></>;
}
