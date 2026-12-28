import Link from "next/link";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { ArrowLeft, PackageCheck, ShoppingBag, Wallet } from "lucide-react";
import SiteHeader from "@/components/site-header";
import { getSession } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your orders | Buy Together" };

const statusLabels = { joined: "Joined · awaiting review", confirmed: "Order confirmed", cancelled: "Cancelled" };
const refundLabels = { pending: "Awaiting admin review", processed: "Refund sent", rejected: "Request declined", reconciliation_required: "Needs admin reconciliation" };

export default async function CustomerOrdersPage() {
  const session = await getSession();
  if (!session?.id || !ObjectId.isValid(session.id)) redirect("/login");
  const userId = new ObjectId(session.id);
  const ordersCollection = await getCollection(COLLECTIONS.orders);
  const orders = await ordersCollection.find({ userId }).sort({ createdAt: -1 }).limit(100).toArray();
  const orderIds = orders.map(order => order._id);
  const [deliveries, refunds] = orderIds.length ? await Promise.all([
    getCollection(COLLECTIONS.deliveries).find({ userId, orderId: { $in: orderIds } }).sort({ createdAt: -1 }).toArray(),
    getCollection(COLLECTIONS.refunds).find({ userId, orderId: { $in: orderIds } }).sort({ createdAt: -1 }).toArray()
  ]) : [[], []];
  const deliveriesByOrder = new Map();
  for (const delivery of deliveries) { const key = String(delivery.orderId); if (!deliveriesByOrder.has(key)) deliveriesByOrder.set(key, []); deliveriesByOrder.get(key).push(delivery); }
  const refundsByOrder = new Map();
  for (const refund of refunds) { const key = String(refund.orderId); if (!refundsByOrder.has(key)) refundsByOrder.set(key, []); refundsByOrder.get(key).push(refund); }
  return <><SiteHeader/><main className="orders-page">
    <Link href="/dashboard" className="orders-back"><ArrowLeft size={15}/> Account dashboard</Link>
    <div className="orders-heading"><div><p className="eyebrow">YOUR ACCOUNT</p><h1>Your group purchases</h1><p>Track each campaign you have joined and its latest status, payments and refunds.</p></div><Link href="/campaigns" className="button-primary"><ShoppingBag size={16}/> Explore campaigns</Link></div>
    {orders.length ? <div className="customer-order-list">{orders.map((order) => <article className="customer-order-card" key={String(order._id)}>
      <div className="customer-order-image">{order.campaign?.image ? <img src={order.campaign.image} alt=""/> : <PackageCheck size={25}/>}</div>
      <div className="customer-order-main"><span className="order-number">{order.orderNumber}</span><h2>{order.campaign?.name || "Group campaign"}</h2><p>{order.quantity} unit{order.quantity === 1 ? "" : "s"} · ৳{Number(order.unitPrice).toLocaleString("en-BD")} each</p><span className={"order-status order-" + order.status}>{statusLabels[order.status] || order.status}</span><small className={"payment-state payment-" + (order.paymentStatus || "not_started")}>Payment: {(order.paymentStatus || "not started").replaceAll("_"," ")}</small>
      {(refundsByOrder.get(String(order._id)) || []).length > 0 && <section className="customer-refund-panel"><div className="customer-refund-heading"><Wallet size={16}/><strong>Refund updates</strong></div>{refundsByOrder.get(String(order._id)).map(refund => <div className="customer-refund-row" key={String(refund._id)}><div><strong>৳{Number(refund.amount || 0).toLocaleString("en-BD")}</strong><span>{refund.reason || "Refund request"}</span><small>{new Date(refund.createdAt).toLocaleDateString("en-BD",{day:"2-digit",month:"short",year:"numeric"})}</small>{refund.status === "processed" && refund.payoutReference && <small>Transaction reference: {refund.payoutReference}</small>}{refund.reviewNote && refund.status !== "pending" && <small>Admin note: {refund.reviewNote}</small>}</div><span className={"order-status refund-" + refund.status}>{refundLabels[refund.status] || refund.status.replaceAll("_"," ")}</span></div>)}</section>}
      {(deliveriesByOrder.get(String(order._id)) || []).map(delivery => <div className="customer-delivery-tracking" key={String(delivery._id)}><strong>Delivery · {delivery.status.replaceAll("_"," ")}</strong><span>{delivery.quantity} unit{delivery.quantity===1?"":"s"} · {delivery.courier || "Courier pending"}</span>{delivery.trackingCode && <span>Tracking: {delivery.trackingCode}</span>}<small>Delivery fee: ৳{Number(delivery.deliveryFee||0).toLocaleString("en-BD")}</small></div>)}{order.status === "confirmed" && <Link className="order-payment-link" href={"/dashboard/orders/" + order._id + "/payment"}>Pay deposit / view history</Link>}</div>
      <div className="customer-order-total"><span>Estimated total</span><strong>৳{Number(order.estimatedTotal).toLocaleString("en-BD")}</strong><small>{new Date(order.createdAt).toLocaleDateString("en-BD",{day:"2-digit",month:"short",year:"numeric"})}</small></div>
    </article>)}</div> : <section className="orders-empty"><PackageCheck size={34}/><h2>No group purchases yet</h2><p>Join a live campaign and your order will appear here.</p><Link href="/campaigns" className="button-primary">Browse campaigns</Link></section>}
    <p className="orders-note">Joining reserves your requested quantity against the campaign limit. Manual deposit submissions are available after order confirmation; payments are only recorded as paid after admin verification. Refunds are processed manually and appear here when an administrator records a request.</p>
  </main></>;
}
