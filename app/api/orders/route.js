import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";
import { createNotification } from "@/lib/notifications";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.id || !ObjectId.isValid(session.id)) return NextResponse.json({ error: "Please log in." }, { status: 401 });
    const ordersCollection = await getCollection(COLLECTIONS.orders);
    const orders = await ordersCollection.find({ userId: new ObjectId(session.id) }).sort({ createdAt: -1 }).limit(100).toArray();
    return NextResponse.json({ orders: orders.map((order) => ({ ...order, _id: String(order._id), userId: String(order.userId), campaignId: String(order.campaignId), createdAt: order.createdAt.toISOString(), updatedAt: order.updatedAt.toISOString() })) });
  } catch (error) {
    console.error("Customer orders load failed:", error);
    return NextResponse.json({ error: "Could not load your orders." }, { status: 500 });
  }
}

export async function POST(request) {
  let reservedCampaign = null;
  let reservedQuantity = 0;
  try {
    const session = await getSession();
    if (!session?.id || !ObjectId.isValid(session.id)) return NextResponse.json({ error: "Please log in to join a campaign." }, { status: 401 });
    const body = await request.json();
    const campaignId = String(body.campaignId || "");
    const quantity = Number(body.quantity);
    if (!ObjectId.isValid(campaignId)) return NextResponse.json({ error: "Invalid campaign." }, { status: 400 });
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) return NextResponse.json({ error: "Choose a quantity between 1 and 100." }, { status: 400 });

    const campaigns = await getCollection(COLLECTIONS.campaigns);
    const now = new Date();
    const campaign = await campaigns.findOneAndUpdate(
      { _id: new ObjectId(campaignId), status: "published", supplierOrderStatus: { $ne: "confirmed" }, deadline: { $gt: now }, $expr: { $lte: [{ $add: [{ $ifNull: ["$quantityCommitted", 0] }, quantity] }, "$maxQuantity"] } },
      { $inc: { quantityCommitted: quantity, participantCount: 1 }, $set: { updatedAt: now } },
      { returnDocument: "after" }
    );
    if (!campaign) return NextResponse.json({ error: "This campaign is no longer available or does not have enough quantity remaining." }, { status: 409 });
    reservedCampaign = campaign;
    reservedQuantity = quantity;

    const userId = new ObjectId(session.id);
    const orderNumber = "BT-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + randomUUID().slice(0, 8).toUpperCase();
    const unitPrice = Number(campaign.price);
    const order = {
      orderNumber, userId, campaignId: campaign._id,
      campaign: { name: campaign.name, slug: campaign.slug, image: campaign.image || "", category: campaign.category },
      quantity, unitPrice, estimatedTotal: unitPrice * quantity,
      currency: "BDT", status: "joined", paymentStatus: "not_started",
      buyer: { name: session.name || "", email: session.email || "", accountType: session.accountType || "individual" },
      createdAt: now, updatedAt: now,
    };
    const result = await getCollection(COLLECTIONS.orders).insertOne(order);
    reservedCampaign = null;
    await createNotification({ userId, type: "order_joined", title: "Campaign joined", message: `Your reservation ${orderNumber} has been created and is awaiting admin review.`, metadata: { orderId: String(result.insertedId) } });
    return NextResponse.json({ order: { ...order, _id: String(result.insertedId), userId: String(userId), campaignId: String(campaign._id), createdAt: now.toISOString(), updatedAt: now.toISOString() } }, { status: 201 });
  } catch (error) {
    if (reservedCampaign && reservedQuantity) {
      try {
        await getCollection(COLLECTIONS.campaigns).updateOne({ _id: reservedCampaign._id }, { $inc: { quantityCommitted: -reservedQuantity, participantCount: -1 } });
      } catch (rollbackError) { console.error("Campaign reservation rollback failed:", rollbackError); }
    }
    console.error("Campaign join failed:", error);
    return NextResponse.json({ error: "Could not create your order. Please try again." }, { status: 500 });
  }
}
