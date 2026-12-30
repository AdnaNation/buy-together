import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/admin";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";
import { getDepositDue, getPaymentConfig } from "@/lib/payment-config";
import { createNotification } from "@/lib/notifications";
import { createAdminAuditLog } from "@/lib/audit-log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { user } = await requireAdmin();
    if (!user) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const collection = await getCollection(COLLECTIONS.payments);
    const payments = await collection.find({}).sort({ createdAt: -1 }).limit(500).toArray();
    return NextResponse.json({ payments: payments.map((p) => ({ ...p, _id: String(p._id), orderId: String(p.orderId), userId: String(p.userId), createdAt: p.createdAt.toISOString(), updatedAt: p.updatedAt.toISOString() })) });
  } catch (error) {
    console.error("Admin payment list failed:", error);
    return NextResponse.json({ error: "Could not load payment submissions." }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const { user } = await requireAdmin();
    if (!user) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const body = await request.json();
    const paymentId = String(body.paymentId || "");
    const action = String(body.action || "");
    const note = String(body.note || "").trim().slice(0, 500);
    if (!ObjectId.isValid(paymentId) || !["approve", "reject"].includes(action)) return NextResponse.json({ error: "Invalid payment review action." }, { status: 400 });
    const payments = await getCollection(COLLECTIONS.payments);
    const payment = await payments.findOne({ _id: new ObjectId(paymentId) });
    if (!payment) return NextResponse.json({ error: "Payment submission not found." }, { status: 404 });
    if (payment.status !== "pending") return NextResponse.json({ error: "This payment has already been reviewed." }, { status: 409 });
    const orders = await getCollection(COLLECTIONS.orders);
    const order = await orders.findOne({ _id: payment.orderId });
    if (!order) return NextResponse.json({ error: "Related order no longer exists." }, { status: 404 });
    const now = new Date();
    const updated = await payments.updateOne({ _id: payment._id, status: "pending" }, { $set: { status: action === "approve" ? "approved" : "rejected", reviewNote: note, reviewedBy: user._id, reviewedAt: now, updatedAt: now } });
    if (!updated.modifiedCount) return NextResponse.json({ error: "This payment was already reviewed." }, { status: 409 });
    const all = await payments.find({ orderId: order._id }).toArray();
    const approved = all.filter((p) => p._id.equals(payment._id) ? action === "approve" : p.status === "approved").reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const pending = all.some((p) => p._id.equals(payment._id) ? false : p.status === "pending");
    if (action === "reject") await orders.updateOne({ _id: order._id, paymentReservedTotal: { $gte: Number(payment.amount) } }, { $inc: { paymentReservedTotal: -Number(payment.amount) } });
    const due = getDepositDue(order, Number(order.depositPercent || getPaymentConfig().depositPercent));
    const paymentStatus = approved >= due ? "paid" : pending ? "pending_review" : approved > 0 ? "partially_paid" : "rejected";
    await orders.updateOne({ _id: order._id }, { $set: { paymentStatus, amountPaid: approved, depositDue: due, updatedAt: now } });
    await createNotification({ userId: order.userId, type: "payment_review", title: action === "approve" ? "Payment approved" : "Payment needs attention", message: action === "approve" ? `Your ৳${Number(payment.amount).toLocaleString("en-BD")} payment for ${order.orderNumber} has been approved.` : `Your payment for ${order.orderNumber} was rejected.${note ? " Note: " + note : ""}`, metadata: { orderId: String(order._id), paymentId: String(payment._id) } });
    await createAdminAuditLog({ admin: user, action: `payment_${action}`, entityType: "payment", entityId: payment._id, summary: `${action === "approve" ? "Approved" : "Rejected"} payment for order ${order.orderNumber}`, metadata: { amount: Number(payment.amount || 0), currency: "BDT" } });
    return NextResponse.json({ success: true, status: action === "approve" ? "approved" : "rejected", orderPaymentStatus: paymentStatus });
  } catch (error) {
    console.error("Admin payment review failed:", error);
    return NextResponse.json({ error: "Could not review this payment." }, { status: 500 });
  }
}
