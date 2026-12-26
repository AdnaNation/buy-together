import Link from "next/link";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { ArrowLeft, PackageCheck, ShoppingBag } from "lucide-react";
import SiteHeader from "@/components/site-header";
import { getSession } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your orders | Buy Together" };

const statusLabels = { joined: "Joined · awaiting review", confirmed: "Order confirmed", cancelled: "Cancelled" };

export default async function CustomerOrdersPage() {
  const session = await getSession();
  if (!session?.id || !ObjectId.isValid(session.id)) redirect("/login");
  const ordersCollection = await getCollection(COLLECTIONS.orders);
  const orders = await ordersCollection.find({ userId: new ObjectId(session.id) }).sort({ createdAt: -1 }).limit(100).toArray();
  const deliveryCollection = await getCollection(COLLECTIONS.deliveries);
  const deliveries = orders.length ? await deliveryCollection.find({ userId: new ObjectId(session.id) }).sort({ createdAt: -1 }).toArray() : [];
  const deliveriesByOrder = new Map();
  for (const delivery of deliveries) { const key = String(delivery.orderId); if (!deliveriesByOrder.has(key)) deliveriesByOrder.set(key, []); deliveriesByOrder.get(key).push(delivery); }
  return <><SiteHeader/><main className="orders-page">
    <Link href="/dashboard" className="orders-back"><ArrowLeft size={15}/> Account dashboard</Link>
    <div className="orders-heading"><div><p className="eyebrow">YOUR ACCOUNT</p><h1>Your group purchases</h1><p>Track each campaign you have joined and its latest status.</p></div><Link href="/campaigns" className="button-primary"><ShoppingBag size={16}/> Explore campaigns</Link></div>
    {orders.length ? <div className="customer-order-list">{orders.map((order) => <article className="customer-order-card" key={String(order._id)}>
      <div className="customer-order-image">{order.campaign?.image ? <img src={order.campaign.image} alt=""/> : <PackageCheck size={25}/>}</div>
      <div className="customer-order-main"><span className="order-number">{order.orderNumber}</span><h2>{order.campaign?.name || "Group campaign"}</h2><p>{order.quantity} unit{order.quantity === 1 ? "" : "s"} · ৳{Number(order.unitPrice).toLocaleString("en-BD")} each</p><span className={"order-status order-" + order.status}>{statusLabels[order.status] || order.status}</span><small className={"payment-state payment-" + (order.paymentStatus || "not_started")}>Payment: {(order.paymentStatus || "not started").replaceAll("_"," ")}</small>{(deliveriesByOrder.get(String(order._id)) || []).map(delivery => <div className="customer-delivery-tracking" key={String(delivery._id)}><strong>Delivery · {delivery.status.replaceAll("_"," ")}</strong><span>{delivery.quantity} unit{delivery.quantity===1?"":"s"} · {delivery.courier || "Courier pending"}</span>{delivery.trackingCode && <span>Tracking: {delivery.trackingCode}</span>}<small>Delivery fee: ৳{Number(delivery.deliveryFee||0).toLocaleString("en-BD")}</small></div>)}{order.status === "confirmed" && <Link className="order-payment-link" href={"/dashboard/orders/" + order._id + "/payment"}>Pay deposit / view history</Link>}</div>
      <div className="customer-order-total"><span>Estimated total</span><strong>৳{Number(order.estimatedTotal).toLocaleString("en-BD")}</strong><small>{new Date(order.createdAt).toLocaleDateString("en-BD",{day:"2-digit",month:"short",year:"numeric"})}</small></div>
    </article>)}</div> : <section className="orders-empty"><PackageCheck size={34}/><h2>No group purchases yet</h2><p>Join a live campaign and your order will appear here.</p><Link href="/campaigns" className="button-primary">Browse campaigns</Link></section>}
    <p className="orders-note">Joining reserves your requested quantity against the campaign limit. Manual deposit submissions are available after order confirmation; payments are only recorded as paid after admin verification.</p>
  </main></>;
}
