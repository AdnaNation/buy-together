import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/admin";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const statuses = ["draft", "placed", "confirmed", "in_production", "ready_to_ship", "shipped", "received", "cancelled"];
function clean(doc) {
  return { ...doc, _id: String(doc._id), campaignId: String(doc.campaignId), supplierId: String(doc.supplierId), createdAt: doc.createdAt?.toISOString?.() || doc.createdAt, updatedAt: doc.updatedAt?.toISOString?.() || doc.updatedAt };
}

export async function GET() {
  try {
    const { user } = await requireAdmin();
    if (!user) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const collection = await getCollection(COLLECTIONS.purchaseOrders);
    const items = await collection.find({}).sort({ updatedAt: -1 }).limit(500).toArray();
    return NextResponse.json({ purchaseOrders: items.map(clean) });
  } catch (error) {
    console.error("Purchase order list failed:", error);
    return NextResponse.json({ error: "Could not load purchase orders." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user } = await requireAdmin();
    if (!user) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const body = await request.json();
    if (!ObjectId.isValid(body.campaignId) || !ObjectId.isValid(body.supplierId)) return NextResponse.json({ error: "Choose a valid campaign and supplier." }, { status: 400 });
    const campaigns = await getCollection(COLLECTIONS.campaigns);
    const suppliers = await getCollection(COLLECTIONS.suppliers);
    const purchaseOrders = await getCollection(COLLECTIONS.purchaseOrders);
    const campaign = await campaigns.findOne({ _id: new ObjectId(body.campaignId) });
    const supplier = await suppliers.findOne({ _id: new ObjectId(body.supplierId), status: "active" });
    if (!campaign) return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
    if (!supplier) return NextResponse.json({ error: "Active supplier not found." }, { status: 404 });
    if (campaign.supplierOrderStatus !== "confirmed") return NextResponse.json({ error: "Approve the campaign for supplier procurement after MOQ is reached before creating a purchase order." }, { status: 409 });
    const existing = await purchaseOrders.findOne({ campaignId: campaign._id, status: { $ne: "cancelled" } });
    if (existing) return NextResponse.json({ error: "An active purchase order already exists for this campaign." }, { status: 409 });
    const quantity = Number(campaign.quantityCommitted || 0);
    const unitCost = Number(body.unitCost);
    const currency = ["USD", "CNY", "BDT"].includes(body.currency) ? body.currency : "USD";
    if (quantity < 1 || !Number.isFinite(unitCost) || unitCost < 0 || unitCost > 100000000) return NextResponse.json({ error: "Enter a valid supplier unit cost." }, { status: 400 });
    const now = new Date();
    const doc = {
      poNumber: "BT-PO-" + now.toISOString().slice(0,10).replaceAll("-","") + "-" + Math.random().toString(36).slice(2,7).toUpperCase(),
      campaignId: campaign._id, campaignName: campaign.name, supplierId: supplier._id, supplierName: supplier.name,
      quantity, unitCost, currency, goodsTotal: Number((quantity * unitCost).toFixed(2)),
      status: "draft", supplierReference: "", paymentTerms: String(body.paymentTerms || "").trim().slice(0,500),
      expectedReadyDate: body.expectedReadyDate ? new Date(body.expectedReadyDate) : null,
      notes: String(body.notes || "").trim().slice(0,2000),
      createdBy: user._id, updatedBy: user._id, createdAt: now, updatedAt: now,
    };
    if (doc.expectedReadyDate && !Number.isFinite(doc.expectedReadyDate.getTime())) return NextResponse.json({ error: "Invalid expected ready date." }, { status: 400 });
    const result = await purchaseOrders.insertOne(doc);
    return NextResponse.json({ purchaseOrder: clean({ ...doc, _id: result.insertedId }) }, { status: 201 });
  } catch (error) {
    console.error("Purchase order create failed:", error);
    return NextResponse.json({ error: "Could not create purchase order." }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const { user } = await requireAdmin();
    if (!user) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const body = await request.json();
    if (!ObjectId.isValid(body.purchaseOrderId) || !statuses.includes(body.status)) return NextResponse.json({ error: "Invalid purchase order update." }, { status: 400 });
    const collection = await getCollection(COLLECTIONS.purchaseOrders);
    const existing = await collection.findOne({ _id: new ObjectId(body.purchaseOrderId) });
    if (!existing) return NextResponse.json({ error: "Purchase order not found." }, { status: 404 });
    if (existing.status === "cancelled" || existing.status === "received") return NextResponse.json({ error: "This purchase order is already closed." }, { status: 409 });
    const currentIndex = statuses.indexOf(existing.status);
    const nextIndex = statuses.indexOf(body.status);
    if (body.status !== "cancelled" && (nextIndex < currentIndex || nextIndex > currentIndex + 1)) return NextResponse.json({ error: "Move the purchase order one step at a time." }, { status: 409 });
    if (body.status === "cancelled" && ["shipped", "received"].includes(existing.status)) return NextResponse.json({ error: "A shipped or received purchase order cannot be cancelled here." }, { status: 409 });
    const supplierReference = String(body.supplierReference ?? existing.supplierReference ?? "").trim().slice(0,120);
    const paymentTerms = String(body.paymentTerms ?? existing.paymentTerms ?? "").trim().slice(0,500);
    const notes = String(body.notes ?? existing.notes ?? "").trim().slice(0,2000);
    const update = { status: body.status, supplierReference, paymentTerms, notes, updatedBy: user._id, updatedAt: new Date() };
    if (body.expectedReadyDate !== undefined) {
      const date = body.expectedReadyDate ? new Date(body.expectedReadyDate) : null;
      if (date && !Number.isFinite(date.getTime())) return NextResponse.json({ error: "Invalid expected ready date." }, { status: 400 });
      update.expectedReadyDate = date;
    }
    await collection.updateOne({ _id: existing._id, status: existing.status }, { $set: update });
    return NextResponse.json({ success: true, status: body.status });
  } catch (error) {
    console.error("Purchase order update failed:", error);
    return NextResponse.json({ error: "Could not update purchase order." }, { status: 500 });
  }
}
