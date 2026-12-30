import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/admin";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";
import { createAdminAuditLog } from "@/lib/audit-log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clean(doc) {
  return { ...doc, _id: String(doc._id), createdAt: doc.createdAt?.toISOString?.() || doc.createdAt, updatedAt: doc.updatedAt?.toISOString?.() || doc.updatedAt };
}

export async function GET() {
  try {
    const { user } = await requireAdmin();
    if (!user) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const suppliers = await getCollection(COLLECTIONS.suppliers);
    const items = await suppliers.find({}).sort({ updatedAt: -1 }).limit(500).toArray();
    return NextResponse.json({ suppliers: items.map(clean) });
  } catch (error) {
    console.error("Supplier list failed:", error);
    return NextResponse.json({ error: "Could not load suppliers." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user } = await requireAdmin();
    if (!user) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const body = await request.json();
    const name = String(body.name || "").trim();
    const country = String(body.country || "").trim();
    const contactName = String(body.contactName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const website = String(body.website || "").trim();
    const notes = String(body.notes || "").trim();
    if (name.length < 2 || name.length > 120) return NextResponse.json({ error: "Supplier name must be 2–120 characters." }, { status: 400 });
    if (country.length < 2 || country.length > 80) return NextResponse.json({ error: "Enter the supplier country." }, { status: 400 });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid supplier email." }, { status: 400 });
    if (website && !/^https:\/\//i.test(website)) return NextResponse.json({ error: "Website must start with https://." }, { status: 400 });
    const suppliers = await getCollection(COLLECTIONS.suppliers);
    const now = new Date();
    const doc = { name, country, contactName, email, phone, website, notes, status: "active", createdBy: user._id, updatedBy: user._id, createdAt: now, updatedAt: now };
    const result = await suppliers.insertOne(doc);
    await createAdminAuditLog({ admin: user, action: "supplier_created", entityType: "supplier", entityId: result.insertedId, summary: `Created supplier ${name}` });
    return NextResponse.json({ supplier: clean({ ...doc, _id: result.insertedId }) }, { status: 201 });
  } catch (error) {
    console.error("Supplier create failed:", error);
    return NextResponse.json({ error: "Could not create supplier." }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const { user } = await requireAdmin();
    if (!user) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const body = await request.json();
    if (!ObjectId.isValid(body.supplierId)) return NextResponse.json({ error: "Invalid supplier ID." }, { status: 400 });
    const suppliers = await getCollection(COLLECTIONS.suppliers);
    const existing = await suppliers.findOne({ _id: new ObjectId(body.supplierId) });
    if (!existing) return NextResponse.json({ error: "Supplier not found." }, { status: 404 });
    if (body.action === "archive" || body.action === "restore") {
      const status = body.action === "archive" ? "archived" : "active";
      await suppliers.updateOne({ _id: existing._id }, { $set: { status, updatedBy: user._id, updatedAt: new Date() } });
      await createAdminAuditLog({ admin: user, action: `supplier_${body.action}`, entityType: "supplier", entityId: existing._id, summary: `${body.action === "archive" ? "Archived" : "Restored"} supplier ${existing.name}` });
      return NextResponse.json({ success: true, status });
    }
    const name = String(body.name || "").trim(), country = String(body.country || "").trim();
    const email = String(body.email || "").trim().toLowerCase(), website = String(body.website || "").trim();
    if (name.length < 2 || name.length > 120 || country.length < 2 || country.length > 80) return NextResponse.json({ error: "Check supplier name and country." }, { status: 400 });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid supplier email." }, { status: 400 });
    if (website && !/^https:\/\//i.test(website)) return NextResponse.json({ error: "Website must start with https://." }, { status: 400 });
    const update = { name, country, contactName: String(body.contactName || "").trim(), email, phone: String(body.phone || "").trim(), website, notes: String(body.notes || "").trim(), updatedBy: user._id, updatedAt: new Date() };
    await suppliers.updateOne({ _id: existing._id }, { $set: update });
    await createAdminAuditLog({ admin: user, action: "supplier_updated", entityType: "supplier", entityId: existing._id, summary: `Updated supplier ${name}` });
    return NextResponse.json({ success: true, supplier: clean({ ...existing, ...update }) });
  } catch (error) {
    console.error("Supplier update failed:", error);
    return NextResponse.json({ error: "Could not update supplier." }, { status: 500 });
  }
}
