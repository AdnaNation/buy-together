import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/admin";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";
import { createNotification } from "@/lib/notifications";
import { createAdminAuditLog } from "@/lib/audit-log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { user } = await requireAdmin();
    if (!user) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const ordersCollection = await getCollection(COLLECTIONS.orders);
    const orders = await ordersCollection.find({}).sort({ createdAt: -1 }).limit(500).toArray();
    return NextResponse.json({ orders: orders.map((order) => ({ ...order, _id: String(order._id), userId: String(order.userId), campaignId: String(order.campaignId), createdAt: order.createdAt.toISOString(), updatedAt: order.updatedAt.toISOString() })) });
  } catch (error) {
    console.error("Admin orders load failed:", error);
    return NextResponse.json({ error: "Could not load orders." }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const { user } = await requireAdmin();
    if (!user) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const { orderId, action } = await request.json();
    if (!ObjectId.isValid(orderId) || !["confirm", "cancel"].includes(action)) return NextResponse.json({ error: "Invalid order action." }, { status: 400 });
    const orders = await getCollection(COLLECTIONS.orders);
    const order = await orders.findOne({ _id: new ObjectId(orderId) });
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    if (order.status !== "joined") return NextResponse.json({ error: "Only joined orders can be changed." }, { status: 409 });
    if (action === "cancel") {
      const campaigns = await getCollection(COLLECTIONS.campaigns);
      const campaign = await campaigns.findOne({ _id: order.campaignId }, { projection: { supplierOrderStatus: 1 } });
      if (campaign?.supplierOrderStatus === "confirmed") return NextResponse.json({ error: "This campaign has already been approved for supplier procurement. Contact the customer and handle the adjustment through a controlled refund workflow." }, { status: 409 });
    }
    const nextStatus = action === "confirm" ? "confirmed" : "cancelled";
    const result = await orders.updateOne(
      { _id: order._id, status: "joined" },
      { $set: { status: nextStatus, reviewedBy: user._id, reviewedAt: new Date(), updatedAt: new Date() } }
    );
    if (!result.modifiedCount) return NextResponse.json({ error: "This order was already updated." }, { status: 409 });
    if (action === "cancel") {
      const campaigns = await getCollection(COLLECTIONS.campaigns);
      await campaigns.updateOne(
        { _id: order.campaignId, quantityCommitted: { $gte: order.quantity } },
        { $inc: { quantityCommitted: -order.quantity, participantCount: -1 }, $set: { updatedAt: new Date() } }
      );
    }
    await createNotification({ userId: order.userId, type: "order_status", title: action === "confirm" ? "Order confirmed" : "Order cancelled", message: `Your order ${order.orderNumber} was ${nextStatus} by the admin.`, metadata: { orderId: String(order._id) } });
    await createAdminAuditLog({ admin: user, action: `order_${action}`, entityType: "order", entityId: order._id, summary: `${action === "confirm" ? "Confirmed" : "Cancelled"} order ${order.orderNumber}` });
    return NextResponse.json({ success: true, status: nextStatus });
  } catch (error) {
    console.error("Admin order update failed:", error);
    return NextResponse.json({ error: "Could not update this order." }, { status: 500 });
  }
}
