import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Users } from "lucide-react";
import SiteHeader from "@/components/site-header";
import { requireAdmin } from "@/lib/admin";
import AdminSuppliersManager from "@/components/admin-suppliers-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Suppliers | Buy Together" };
export default async function AdminSuppliersPage(){
 const {user}=await requireAdmin();if(!user)redirect("/dashboard");
 return <><SiteHeader/><main className="admin-page">
  <Link href="/admin" className="orders-back"><ArrowLeft size={15}/> Admin dashboard</Link>
  <div className="admin-topline"><div><p className="eyebrow">PROCUREMENT DIRECTORY</p><h1>Suppliers</h1><p>Keep supplier contacts and sourcing notes in one place.</p></div><Users size={30}/></div>
  <AdminSuppliersManager/>
  <p className="admin-note">Supplier records are internal references. Adding a supplier does not verify their identity, quality, licensing or payment details.</p>
 </main></>;
}
