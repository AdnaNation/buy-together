import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import SiteHeader from "@/components/site-header";
import PaymentSubmissionForm from "@/components/payment-submission-form";
import { getSession } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";
import { getDepositDue, getPaymentConfig } from "@/lib/payment-config";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pay deposit | Buy Together" };

const statusLabels = { pending: "Pending verification", approved: "Approved", rejected: "Rejected" };

export default async function OrderPaymentPage({ params }) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.id || !ObjectId.isValid(session.id)) redirect("/login");
  if (!ObjectId.isValid(id)) notFound();
  const orders = await getCollection(COLLECTIONS.orders);
  const order = await orders.findOne({ _id: new ObjectId(id), userId: new ObjectId(session.id) });
  if (!order) notFound();
  const config = getPaymentConfig();
  const depositPercent = Number(order.depositPercent || config.depositPercent);
  const due = getDepositDue(order, depositPercent);
  const paymentCollection = await getCollection(COLLECTIONS.payments);
  const payments = await paymentCollection.find({ orderId: order._id }).sort({ createdAt: -1 }).toArray();
  const counted = payments.filter((p) => ["pending", "approved"].includes(p.status)).reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const approved = payments.filter((p) => p.status === "approved").reduce((sum, p) => sum + Number(p.amount || 0), 0);
  return <><SiteHeader/><main className="orders-page payment-page">
    <Link href="/dashboard/orders" className="orders-back"><ArrowLeft size={15}/> Your orders</Link>
    <div className="orders-heading"><div><p className="eyebrow">ORDER PAYMENT</p><h1>Deposit payment</h1><p>{order.orderNumber} · {order.campaign?.name || "Group purchase"}</p></div><span className="account-pill"><ShieldCheck size={15}/> Manual verification</span></div>
    <section className="payment-summary">
      <div><span>Order estimate</span><strong>৳{Number(order.estimatedTotal).toLocaleString("en-BD")}</strong></div>
      <div><span>Deposit target ({depositPercent}%)</span><strong>৳{due.toLocaleString("en-BD")}</strong></div>
      <div><span>Approved so far</span><strong>৳{approved.toLocaleString("en-BD")}</strong></div>
      <div><span>Awaiting / remaining</span><strong>৳{Math.max(0,due-counted).toLocaleString("en-BD")}</strong></div>
    </section>
    {order.status !== "confirmed" ? <div className="payment-warning">Payment submission will open after an administrator confirms your order.</div> :
      <PaymentSubmissionForm orderId={String(order._id)} due={due} alreadyCounted={counted} methods={config.methods}/>}
    <section className="payment-history"><div className="admin-table-heading"><h2>Payment history</h2><span>{payments.length} submissions</span></div>
      {payments.length ? payments.map((payment) => <article className="payment-history-row" key={String(payment._id)}><div><strong>{payment.methodLabel} · ৳{Number(payment.amount).toLocaleString("en-BD")}</strong><span>Transaction: {payment.transactionId}</span><small>{new Date(payment.createdAt).toLocaleString("en-BD")}</small>{payment.reviewNote && <small>Admin note: {payment.reviewNote}</small>}</div><span className={"order-status payment-" + payment.status}>{statusLabels[payment.status] || payment.status}</span></article>) : <p className="payment-history-empty">No payments submitted yet.</p>}
    </section>
    <p className="orders-note">This is a deposit request only, calculated from the campaign's estimated order total. Final shipping, customs, tax and settlement amounts may be calculated separately. A submitted transaction is not considered paid until an admin approves it.</p>
  </main></>;
}
