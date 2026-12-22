"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";

function toLocalDateTime(value) {\n  if (!value) return "";\n  const date = new Date(value);\n  const pad = (number) => String(number).padStart(2, "0");\n  return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate()) + "T" + pad(date.getHours()) + ":" + pad(date.getMinutes());\n}\n\nexport default function AdminCampaignForm({ initialCampaign }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: initialCampaign?.name || "",
    description: initialCampaign?.description || "",
    category: initialCampaign?.category || "",
    image: initialCampaign?.image || "",
    price: initialCampaign?.price ?? "",
    moq: initialCampaign?.moq ?? 100,
    maxQuantity: initialCampaign?.maxQuantity ?? 500,
    deadline: initialCampaign?.deadline ? toLocalDateTime(initialCampaign.deadline) : "",
    status: initialCampaign?.status || "draft",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  function change(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }

  async function submit(event) {
    event.preventDefault();
    setSaving(true); setError("");
    try {
      const response = await fetch(initialCampaign ? "/api/admin/campaigns/" + initialCampaign._id : "/api/admin/campaigns", {
        method: initialCampaign ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, deadline: new Date(form.deadline).toISOString() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save campaign.");
      router.push("/admin");
      router.refresh();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  return <form className="admin-form" onSubmit={submit}>
    <Link href="/admin" className="detail-back"><ArrowLeft size={15}/> Admin campaigns</Link>
    <div className="admin-form-heading"><div><p className="eyebrow">CAMPAIGN DETAILS</p><h1>{initialCampaign ? "Edit campaign" : "Create a campaign"}</h1><p>Set the product offer and group-buying target. Prices are estimates until supplier and freight costs are confirmed.</p></div></div>
    <label>Product / campaign name<input name="name" value={form.name} onChange={change} minLength="3" maxLength="120" required placeholder="e.g. Stainless steel water bottle"/></label>
    <label>Category<input name="category" value={form.category} onChange={change} required maxLength="60" placeholder="e.g. Home & kitchen"/></label>
    <label>Description<textarea name="description" value={form.description} onChange={change} required minLength="20" maxLength="3000" rows="5" placeholder="Describe the product, key specifications and what customers should know."/></label>
    <label>Product image URL (HTTPS)<input type="url" name="image" value={form.image} onChange={change} placeholder="https://..."/></label>
    <div className="admin-form-row">
      <label>Estimated unit price (BDT)<input type="number" name="price" value={form.price} onChange={change} min="1" max="10000000" step="0.01" required/></label>
      <label>Supplier MOQ (units)<input type="number" name="moq" value={form.moq} onChange={change} min="1" step="1" required/></label>
      <label>Maximum quantity<input type="number" name="maxQuantity" value={form.maxQuantity} onChange={change} min="1" step="1" required/></label>
    </div>
    <div className="admin-form-row">
      <label>Campaign deadline<input type="datetime-local" name="deadline" value={form.deadline} onChange={change} required/></label>
      <label>Initial status<select name="status" value={form.status} onChange={change}><option value="draft">Draft</option><option value="published">Published</option><option value="paused">Paused</option></select></label>
    </div>
    {error && <p className="auth-error" role="alert">{error}</p>}
    <div className="admin-form-actions"><Link href="/admin" className="button-secondary">Cancel</Link><button className="button-primary" type="submit" disabled={saving}><Save size={16}/>{saving ? "Saving…" : "Save campaign"}</button></div>
  </form>;
}
