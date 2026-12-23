"use client";

import { useEffect, useState } from "react";

export default function AdminOrdersTable() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/orders", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load orders.");
      setOrders(data.orders || []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function update(orderId, action) {
    if (action === "cancel" && !window.confirm("Cancel this customer reservation and release its quantity?")) return;
    setBusyId(orderId); setError("");
    try {
      const response = await fetch("/api/admin/orders", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId, action }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update order.");
      await load();
    } catch (err) { setError(err.message); }
    finally { setBusyId(""); }
  }

  if (loading) return <div className="orders-loading">Loading orders…</div>;
  return <section className="admin-table-panel admin-orders-panel">
    <div className="admin-table-heading"><h2>All customer orders</h2><span>{orders.length} records</span></div>
    {error && <p className="orders-error" role="alert">{error}</p>}
    {!orders.length ? <div className="admin-empty"><h3>No customer orders yet</h3><p>Orders will appear here when customers join published campaigns.</p></div> :
      <div className="admin-orders-list">{orders.map((order) => <article className="admin-order-row" key={order._id}>
        <div className="admin-order-main"><strong>{order.campaign?.name || "Campaign"}</strong><span>{order.orderNumber} · {order.buyer?.name || "Customer"} · {order.buyer?.email || ""}</span><small>{new Date(order.createdAt).toLocaleString("en-BD")}</small></div>
        <div className="admin-order-quantity"><strong>{order.quantity} units</strong><span>৳{Number(order.estimatedTotal).toLocaleString("en-BD")}</span></div>
        <span className={"order-status order-" + order.status}>{order.status}</span>
        {order.status === "joined" ? <div className="admin-order-actions"><button disabled={!!busyId} onClick={() => update(order._id,"confirm")}>{busyId === order._id ? "Saving…" : "Confirm"}</button><button className="cancel" disabled={!!busyId} onClick={() => update(order._id,"cancel")}>Cancel</button></div> : <span className="admin-order-done">Reviewed</span>}
      </article>)}</div>}
  </section>;
}
