"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";

const labels = { pending: "Pending review", approved: "Approved", rejected: "Rejected" };

export default function AdminPaymentsTable() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/payments", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load payments.");
      setPayments(data.payments || []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function review(paymentId, action) {
    const note = action === "reject" ? window.prompt("Reason for rejecting this payment (optional):") : "";
    if (action === "reject" && note === null) return;
    setBusyId(paymentId); setError("");
    try {
      const response = await fetch("/api/admin/payments", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paymentId, action, note }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not review payment.");
      await load();
    } catch (err) { setError(err.message); }
    finally { setBusyId(""); }
  }

  if (loading) return <div className="orders-loading">Loading payment submissions…</div>;
  return <section className="admin-table-panel admin-payments-panel">
    <div className="admin-table-heading"><h2>Payment submissions</h2><span>{payments.filter((p) => p.status === "pending").length} awaiting review · {payments.length} total</span></div>
    {error && <p className="orders-error" role="alert">{error}</p>}
    {!payments.length ? <div className="admin-empty"><h3>No payment submissions yet</h3><p>Customer transaction references will appear here for verification.</p></div> :
      <div className="admin-payments-list">{payments.map((payment) => <article className="admin-payment-row" key={payment._id}>
        <div className="admin-payment-main"><strong>{payment.methodLabel} · ৳{Number(payment.amount).toLocaleString("en-BD")}</strong><span>{payment.orderNumber} · {payment.customer?.name || "Customer"} · {payment.customer?.email || ""}</span><small>Sender: {payment.senderNumber} · Txn: {payment.transactionId}</small><small>{new Date(payment.createdAt).toLocaleString("en-BD")}</small>{payment.reviewNote && <small>Review note: {payment.reviewNote}</small>}</div>
        <span className={"order-status payment-" + payment.status}>{labels[payment.status] || payment.status}</span>
        {payment.status === "pending" ? <div className="admin-order-actions"><button disabled={!!busyId} onClick={() => review(payment._id,"approve")}><Check size={13}/> Approve</button><button className="cancel" disabled={!!busyId} onClick={() => review(payment._id,"reject")}><X size={13}/> Reject</button></div> : <span className="admin-order-done">Reviewed</span>}
      </article>)}</div>}
  </section>;
}
