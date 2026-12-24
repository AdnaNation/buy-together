"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Copy, CreditCard } from "lucide-react";

export default function PaymentSubmissionForm({ orderId, due, alreadyCounted, methods }) {
  const router = useRouter();
  const [method, setMethod] = useState("bkash");
  const [amount, setAmount] = useState(String(Math.max(0, due - alreadyCounted)));
  const [senderNumber, setSenderNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selected = methods[method];
  const outstanding = Math.max(0, due - alreadyCounted);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(""); setSuccess("");
    try {
      const response = await fetch("/api/payments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId, method, amount: Number(amount), senderNumber, transactionId }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not submit payment.");
      setSuccess("Payment submitted for verification. Reference: " + data.payment._id.slice(-8).toUpperCase());
      setTransactionId(""); setSenderNumber(""); setAmount(String(Math.max(0, outstanding - Number(amount))));
      router.refresh();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  if (!outstanding) return <div className="payment-complete"><CheckCircle2 size={20}/> Deposit target has been covered. Further settlement instructions will be provided separately.</div>;
  return <form className="payment-form" onSubmit={submit}>
    <label>Payment method<select value={method} onChange={(e) => setMethod(e.target.value)}><option value="bkash">bKash</option><option value="nagad">Nagad</option><option value="bank">Bank transfer</option></select></label>
    <div className="payment-instructions"><div><span>Send money to</span><strong>{selected.number || "Not configured"}</strong>{selected.accountName && <small>{selected.accountName}</small>}{selected.type && <small>{selected.type}</small>}</div>{selected.number && <button type="button" onClick={() => navigator.clipboard?.writeText(selected.number)} aria-label="Copy payment number"><Copy size={15}/> Copy</button>}</div>
    <p className="payment-howto">Complete the transfer using the selected method, then enter the exact transaction/reference ID and sender details below. Do not submit until the transfer is successful.</p>
    <label>Amount (BDT)<input type="number" min="1" max={outstanding} step="1" required value={amount} onChange={(e) => setAmount(e.target.value)}/><small>Remaining deposit: ৳{outstanding.toLocaleString("en-BD")}</small></label>
    <label>Sender phone / account reference<input required minLength={6} maxLength={40} value={senderNumber} onChange={(e) => setSenderNumber(e.target.value)} placeholder="e.g. 01XXXXXXXXX"/></label>
    <label>Transaction / reference ID<input required minLength={5} maxLength={100} value={transactionId} onChange={(e) => setTransactionId(e.target.value)} placeholder="Enter exact transaction ID"/></label>
    {error && <p className="payment-error" role="alert">{error}</p>}
    {success && <p className="payment-success" role="status">{success}</p>}
    <button className="payment-submit" disabled={busy || !selected.number}><CreditCard size={16}/>{busy ? "Submitting…" : "Submit payment for verification"}</button>
    {!selected.number && <small className="payment-unconfigured">This payment method is not configured. Choose another method or contact support.</small>}
    <p className="payment-disclaimer">Your submission remains pending until an administrator verifies it. Never share your PIN, OTP or password.</p>
  </form>;
}
