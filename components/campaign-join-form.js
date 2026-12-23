"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag } from "lucide-react";

export default function CampaignJoinForm({ campaignId, unitPrice, maxQuantity, committed, loginRequired }) {
  const router = useRouter();
  const available = Math.max(0, Number(maxQuantity) - Number(committed));
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function join() {
    setBusy(true); setError(""); setSuccess("");
    try {
      const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ campaignId, quantity }) });
      const data = await response.json();
      if (response.status === 401) { router.push("/login?next=" + encodeURIComponent(window.location.pathname)); return; }
      if (!response.ok) throw new Error(data.error || "Could not join this campaign.");
      setSuccess("Your group purchase has been reserved. Order " + data.order.orderNumber);
      router.refresh();
      router.push("/dashboard/orders");
    } catch (err) { setError(err.message); setBusy(false); }
  }

  if (available < 1) return <div className="join-unavailable">This campaign has reached its maximum quantity.</div>;
  return <div className="join-widget">
    <div className="join-quantity-row"><span>Quantity</span><div className="join-quantity-control"><button type="button" aria-label="Decrease quantity" disabled={quantity <= 1 || busy} onClick={() => setQuantity((v) => Math.max(1, v - 1))}><Minus size={15}/></button><strong>{quantity}</strong><button type="button" aria-label="Increase quantity" disabled={quantity >= Math.min(100, available) || busy} onClick={() => setQuantity((v) => Math.min(Math.min(100, available), v + 1))}><Plus size={15}/></button></div></div>
    <div className="join-total-row"><span>Estimated total</span><strong>৳{(Number(unitPrice) * quantity).toLocaleString("en-BD")}</strong></div>
    <p className="join-estimate-note">Estimate only. No payment is collected at this step. Final costs and payment instructions will be shared before settlement.</p>
    {error && <p className="join-error" role="alert">{error}</p>}
    {success && <p className="join-success" role="status">{success}</p>}
    <button className="detail-join-button" type="button" disabled={busy} onClick={join}><ShoppingBag size={16}/>{busy ? "Reserving…" : loginRequired ? "Log in to join" : "Join this group"}</button>
    <small className="join-availability">{available.toLocaleString("en-BD")} units still available · Max 100 per order</small>
  </div>;
}
