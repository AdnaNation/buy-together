"use client";

import { useState } from "react";

export default function AdminCampaignStatus({ campaignId, status }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function update(nextStatus) {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/campaigns/" + campaignId, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "status", status: nextStatus }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update status.");
      window.location.reload();
    } catch (err) { setError(err.message); setBusy(false); }
  }
  const next = status === "published" ? "paused" : status === "paused" || status === "draft" ? "published" : null;
  return <span className="admin-status-control">{next && <button disabled={busy} onClick={() => update(next)}>{busy ? "Updating…" : next === "published" ? "Publish" : "Pause"}</button>}{status !== "cancelled" && <button className="admin-cancel-button" disabled={busy} onClick={() => window.confirm("Cancel this campaign? This cannot be undone.") && update("cancelled")}>Cancel</button>}{error && <small role="alert">{error}</small>}</span>;
}
