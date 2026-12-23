"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, PackageCheck } from "lucide-react";

export default function AdminCampaignReadiness() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/campaigns", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load campaign readiness.");
      setCampaigns((data.campaigns || []).filter((campaign) => campaign.status === "published"));
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function confirmSupplierOrder(campaign) {
    if (!window.confirm("Mark the supplier order for " + campaign.name + " as approved for manual procurement? This does not send an order or payment to the supplier.")) return;
    setBusyId(campaign._id); setError("");
    try {
      const response = await fetch("/api/admin/campaigns/" + campaign._id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "supplier-order-confirm" }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not confirm supplier order.");
      await load();
    } catch (err) { setError(err.message); }
    finally { setBusyId(""); }
  }

  if (loading) return <div className="orders-loading">Checking campaign MOQ progress…</div>;
  return <section className="admin-table-panel admin-readiness-panel">
    <div className="admin-table-heading"><h2>Supplier order readiness</h2><span>{campaigns.filter((c) => Number(c.quantityCommitted || 0) >= Number(c.moq || 0)).length} MOQ reached</span></div>
    {error && <p className="orders-error" role="alert">{error}</p>}
    {!campaigns.length ? <p className="admin-readiness-empty">No published campaigns at the moment.</p> : <div className="admin-readiness-list">{campaigns.map((campaign) => {
      const committed = Number(campaign.quantityCommitted || 0);
      const moq = Number(campaign.moq || 0);
      const reached = moq > 0 && committed >= moq;
      const confirmed = campaign.supplierOrderStatus === "confirmed";
      return <article className="admin-readiness-row" key={campaign._id}>
        <div><strong>{campaign.name}</strong><span>{committed.toLocaleString("en-BD")} / {moq.toLocaleString("en-BD")} units committed</span></div>
        <div className="readiness-progress"><span style={{ width: Math.min(100, moq ? committed / moq * 100 : 0) + "%" }}/></div>
        {confirmed ? <span className="readiness-confirmed"><CheckCircle2 size={14}/> Approved</span> : reached ? <button disabled={!!busyId} onClick={() => confirmSupplierOrder(campaign)}>{busyId === campaign._id ? "Saving…" : "Approve supplier order"}</button> : <span className="readiness-waiting"><PackageCheck size={14}/> Waiting for MOQ</span>}
      </article>;
    })}</div>}
    <p className="admin-readiness-note">Approval records your decision to proceed with manual supplier procurement. It does not send a purchase order, transfer funds or change customer payment status.</p>
  </section>;
}
