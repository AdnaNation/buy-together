import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";
import { requireAdmin, campaignToClient } from "@/lib/admin";

export const runtime = "nodejs";

function slugify(value) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

export async function PATCH(request, { params }) {
  try {
    const { user } = await requireAdmin();
    if (!user) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const { id } = await params;
    if (!ObjectId.isValid(id)) return NextResponse.json({ error: "Invalid campaign ID." }, { status: 400 });
    const campaigns = await getCollection(COLLECTIONS.campaigns);
    const existing = await campaigns.findOne({ _id: new ObjectId(id) });
    if (!existing) return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
    const body = await request.json();

    if (body.action === "supplier-order-confirm") {
      const committed = Number(existing.quantityCommitted || 0);
      const moq = Number(existing.moq || 0);
      if (existing.status !== "published") return NextResponse.json({ error: "Only published campaigns can be approved for supplier procurement." }, { status: 409 });
      if (moq < 1 || committed < moq) return NextResponse.json({ error: "The campaign has not reached its minimum order quantity yet." }, { status: 409 });
      if (existing.supplierOrderStatus === "confirmed") return NextResponse.json({ error: "Supplier order was already approved." }, { status: 409 });
      const approval = await campaigns.updateOne({ _id: existing._id, status: "published", supplierOrderStatus: { $ne: "confirmed" }, $expr: { $gte: [{ $ifNull: ["$quantityCommitted", 0] }, "$moq"] } }, { $set: { supplierOrderStatus: "confirmed", supplierOrderApprovedAt: new Date(), supplierOrderApprovedBy: user._id, updatedAt: new Date(), updatedBy: user._id } });
      if (!approval.modifiedCount) return NextResponse.json({ error: "Campaign readiness changed. Refresh and check the MOQ again." }, { status: 409 });
    } else if (body.action === "status") {
      const allowed = ["draft", "published", "paused", "cancelled"];
      if (!allowed.includes(body.status)) return NextResponse.json({ error: "Invalid campaign status." }, { status: 400 });
      if (existing.status === "cancelled" && body.status !== "cancelled") return NextResponse.json({ error: "Cancelled campaigns cannot be reactivated. Create a new campaign instead." }, { status: 409 });
      if (existing.supplierOrderStatus === "confirmed" && body.status === "cancelled") return NextResponse.json({ error: "This campaign has already been approved for supplier procurement. Use the controlled import/refund workflow instead of cancelling it here." }, { status: 409 });
      if (body.status === "published" && new Date(existing.deadline) <= new Date()) return NextResponse.json({ error: "This campaign deadline has passed. Edit the deadline before publishing." }, { status: 400 });
      await campaigns.updateOne({ _id: existing._id }, { $set: { status: body.status, updatedAt: new Date(), updatedBy: user._id } });
    } else {
      if (existing.supplierOrderStatus === "confirmed") return NextResponse.json({ error: "Campaign details are locked after supplier procurement approval." }, { status: 409 });
      const name = String(body.name || "").trim();
      const description = String(body.description || "").trim();
      const category = String(body.category || "").trim();
      const image = String(body.image || "").trim();
      const price = Number(body.price), moq = Number(body.moq), maxQuantity = Number(body.maxQuantity);
      const deadline = new Date(body.deadline);
      const status = ["draft", "published", "paused", "cancelled"].includes(body.status) ? body.status : existing.status;
      if (name.length < 3 || name.length > 120 || description.length < 20 || description.length > 3000 || category.length < 2 || category.length > 60) return NextResponse.json({ error: "Check the name, description and category fields." }, { status: 400 });
      if (!Number.isFinite(price) || price < 1 || price > 10000000 || !Number.isInteger(moq) || moq < 1 || !Number.isInteger(maxQuantity) || maxQuantity < moq) return NextResponse.json({ error: "Check the price, MOQ and maximum quantity." }, { status: 400 });
      if (maxQuantity < Number(existing.quantityCommitted || 0)) return NextResponse.json({ error: "Maximum quantity cannot be lower than the quantity already reserved by customers." }, { status: 409 });
      if (!Number.isFinite(deadline.getTime()) || deadline <= new Date()) return NextResponse.json({ error: "Choose a future campaign deadline." }, { status: 400 });
      if (image && (!/^https:\/\//i.test(image) || image.length > 1000)) return NextResponse.json({ error: "Image must be a valid HTTPS URL." }, { status: 400 });
      const slug = slugify(name) || existing.slug || "campaign-" + Date.now();
      const duplicate = await campaigns.findOne({ slug, _id: { $ne: existing._id } });
      if (duplicate) return NextResponse.json({ error: "Another campaign already uses this name." }, { status: 409 });
      await campaigns.updateOne({ _id: existing._id }, { $set: { name, slug, description, category, image, price, moq, maxQuantity, deadline, status, updatedAt: new Date(), updatedBy: user._id } });
    }
    const updated = await campaigns.findOne({ _id: existing._id });
    return NextResponse.json({ campaign: campaignToClient(updated) });
  } catch (error) {
    console.error("Campaign update failed:", error);
    return NextResponse.json({ error: "Could not update campaign." }, { status: 500 });
  }
}
