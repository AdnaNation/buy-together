import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, CreditCard } from "lucide-react";
import SiteHeader from "@/components/site-header";
import { requireAdmin } from "@/lib/admin";
import AdminPaymentsTable from "@/components/admin-payments-table";

export const dynamic = "force-dynamic";
export const metadata = { title: "Payment verification | Buy Together" };

export default async function AdminPaymentsPage() {
  const { user } = await requireAdmin();
  if (!user) redirect("/dashboard");
  return <><SiteHeader/><main className="admin-page">
    <Link href="/admin" className="orders-back"><ArrowLeft size={15}/> Admin dashboard</Link>
    <div className="admin-topline"><div><p className="eyebrow">FINANCE CONTROL</p><h1>Payment verification</h1><p>Review customer-submitted bKash, Nagad and bank transfer references.</p></div><CreditCard size={30}/></div>
    <AdminPaymentsTable/>
    <p className="admin-note">Verify every transaction in the relevant provider or bank account before approving it. Approving a submission updates the order's recorded deposit balance; it does not initiate a refund or supplier payment.</p>
  </main></>;
}
