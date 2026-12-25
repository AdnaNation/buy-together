import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/admin";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const statuses = ["planning", "booked", "in_transit", "customs", "warehouse", "completed", "on_hold"];
const costFields = ["freight", "insurance", "customsDuty", "vat", "portFees", "brokerFees", "otherCosts"];
function clean(doc) {
  return { ...doc, _id: String(doc._id), purchaseOrderId: String(doc.purchaseOrderId), createdAt: doc.createdAt?.toISOString?.() || doc.createdAt, updatedAt: doc.updatedAt?.toISOString?.() || doc.updatedAt, etd: doc.etd?.toISOString?.() || doc.etd || null, eta: doc.eta?.toISOString?.() || doc.eta || null };
}
function money(value) { const n = Number(value || 0); return Number.isFinite(n) && n >= 0 && n <= 1000000000 ? Number(n.toFixed(2)) : null; }

export async function GET() {
  try {
    const { user } = await requireAdmin();
    if (!user) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const collection = await getCollection(COLLECTIONS.importBatches);
    const items = await collection.find({}).sort({ updatedAt: -1 }).limit(500).toArray();
    return NextResponse.json({ importBatches: items.map(clean) });
  } catch (error) {
    console.error("Import batch list failed:", error);
    return NextResponse.json({ error: "Could not load import batches." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user } = await requireAdmin();
    if (!user) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const body = await request.json();
    if (!ObjectId.isValid(body.purchaseOrderId)) return NextResponse.json({ error: "Choose a valid purchase order." }, { status: 400 });
    const orders = await getCollection(COLLECTIONS.purchaseOrders);
    const batches = await getCollection(COLLECTIONS.importBatches);
    const po = await orders.findOne({ _id: new ObjectId(body.purchaseOrderId), status: { $in: ["placed","confirmed","in_production","ready_to_ship","shipped"] } });
    if (!po) return NextResponse.json({ error: "Only a placed or later-stage purchase order can enter an import batch." }, { status: 409 });
    const existing = await batches.findOne({ purchaseOrderId: po._id, status: { $ne: "completed" } });
    if (existing) return NextResponse.json({ error: "This purchase order already belongs to an active import batch." }, { status: 409 });
    const cost = {};
    for (const field of costFields) {
      const value = money(body.estimatedCosts?.[field] ?? body[field]);
      if (value === null) return NextResponse.json({ error: "Invalid cost value: " + field }, { status: 400 });
      cost[field] = value;
    }
    const etd = body.etd ? new Date(body.etd) : null, eta = body.eta ? new Date(body.eta) : null;
    if ((etd && !Number.isFinite(etd.getTime())) || (eta && !Number.isFinite(eta.getTime()))) return NextResponse.json({ error: "Invalid ETD or ETA date." }, { status: 400 });
    const now = new Date();
    const doc = {
      batchNumber: "BT-IMP-" + now.toISOString().slice(0,10).replaceAll("-","") + "-" + Math.random().toString(36).slice(2,7).toUpperCase(),
      purchaseOrderId: po._id, poNumber: po.poNumber, campaignId: po.campaignId, campaignName: po.campaignName,
      supplierName: po.supplierName, quantity: po.quantity, status: "planning",
      originCountry: String(body.originCountry || "").trim().slice(0,80),
      originPort: String(body.originPort || "").trim().slice(0,120), destinationPort: String(body.destinationPort || "").trim().slice(0,120),
      freightForwarder: String(body.freightForwarder || "").trim().slice(0,160),
      trackingReference: String(body.trackingReference || "").trim().slice(0,160),
      etd, eta, currency: "BDT", estimatedCosts: cost, actualCosts: null,
      notes: String(body.notes || "").trim().slice(0,2000),
      createdBy: user._id, updatedBy: user._id, createdAt: now, updatedAt: now,
    };
    const result = await batches.insertOne(doc);
    return NextResponse.json({ importBatch: clean({ ...doc, _id: result.insertedId }) }, { status: 201 });
  } catch (error) {
    console.error("Import batch create failed:", error);
    return NextResponse.json({ error: "Could not create import batch." }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const { user } = await requireAdmin();
    if (!user) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const body = await request.json();
    if (!ObjectId.isValid(body.batchId) || !statuses.includes(body.status)) return NextResponse.json({ error: "Invalid import batch update." }, { status: 400 });
    const collection = await getCollection(COLLECTIONS.importBatches);
    const existing = await collection.findOne({ _id: new ObjectId(body.batchId) });
    if (!existing) return NextResponse.json({ error: "Import batch not found." }, { status: 404 });
    if (existing.status === "completed") return NextResponse.json({ error: "Completed import batches are locked." }, { status: 409 });
    const currentIndex = statuses.indexOf(existing.status), nextIndex = statuses.indexOf(body.status);
    const resumeFromHold = existing.status === "on_hold" && body.status === "planning";\n    if (!resumeFromHold && body.status !== "on_hold" && (nextIndex < currentIndex || nextIndex > currentIndex + 1)) return NextResponse.json({ error: "Move the import batch one stage at a time." }, { status: 409 });
    const estimatedCosts = {};
    const actualCosts = {};
    for (const field of costFields) {
      const estimate = money(body.estimatedCosts?.[field] ?? existing.estimatedCosts?.[field] ?? 0);
      const actual = money(body.actualCosts?.[field] ?? existing.actualCosts?.[field] ?? 0);
      if (estimate === null || actual === null) return NextResponse.json({ error: "Invalid import cost values." }, { status: 400 });
      estimatedCosts[field] = estimate; actualCosts[field] = actual;
    }
    const update = {
      status: body.status,
      originCountry: String(body.originCountry ?? existing.originCountry ?? "").trim().slice(0,80),
      originPort: String(body.originPort ?? existing.originPort ?? "").trim().slice(0,120),
      destinationPort: String(body.destinationPort ?? existing.destinationPort ?? "").trim().slice(0,120),
      freightForwarder: String(body.freightForwarder ?? existing.freightForwarder ?? "").trim().slice(0,160),
      trackingReference: String(body.trackingReference ?? existing.trackingReference ?? "").trim().slice(0,160),
      estimatedCosts, actualCosts,
      notes: String(body.notes ?? existing.notes ?? "").trim().slice(0,2000),
      updatedBy: user._id, updatedAt: new Date(),
    };
    for (const field of ["etd","eta"]) if (body[field] !== undefined) {
      const date = body[field] ? new Date(body[field]) : null;
      if (date && !Number.isFinite(date.getTime())) return NextResponse.json({ error: "Invalid " + field.toUpperCase() + " date." }, { status: 400 });
      update[field] = date;
    }
    await collection.updateOne({ _id: existing._id, status: existing.status }, { $set: update });
    return NextResponse.json({ success: true, status: body.status });
  } catch (error) {
    console.error("Import batch update failed:", error);
    return NextResponse.json({ error: "Could not update import batch." }, { status: 500 });
  }
}
