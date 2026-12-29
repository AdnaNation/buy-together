import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";
import { getDepositDue, getPaymentConfig } from "@/lib/payment-config";
import { createNotification } from "@/lib/notifications";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session?.id || !ObjectId.isValid(session.id)) return NextResponse.json({ error: "Please log in." }, { status: 401 });
    const body = await request.json();
    const orderId = String(body.orderId || "");
    const method = String(body.method || "").toLowerCase();
    const senderNumber = String(body.senderNumber || "").trim();
    const transactionId = String(body.transactionId || "").trim();
    const amount = Number(body.amount);
    if (!ObjectId.isValid(orderId)) return NextResponse.json({ error: "Invalid order." }, { status: 400 });
    if (!["bkash", "nagad", "bank"].includes(method)) return NextResponse.json({ error: "Choose a supported payment method." }, { status: 400 });
    if (senderNumber.length < 6 || senderNumber.length > 40) return NextResponse.json({ error: "Enter a valid sender phone or account reference." }, { status: 400 });
    if (transactionId.length < 5 || transactionId.length > 100 || !/^[a-zA-Z0-9-]+$/.test(transactionId)) return NextResponse.json({ error: "Enter a valid transaction/reference ID." }, { status: 400 });
    if (!Number.isInteger(amount) || amount < 1 || amount > 100000000) return NextResponse.json({ error: "Enter a valid payment amount." }, { status: 400 });

    const order = await getCollection(COLLECTIONS.orders).findOne({ _id: new ObjectId(orderId), userId: new ObjectId(session.id) });
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    if (order.status !== "confirmed") return NextResponse.json({ error: "Payment submission opens after your order is confirmed by the admin." }, { status: 409 });
    const config = getPaymentConfig();
    const methodConfig = config.methods[method];
    if (!methodConfig.number) return NextResponse.json({ error: "This payment method is not configured yet. Please contact support." }, { status: 503 });

    const depositPercent = Number(order.depositPercent || config.depositPercent);
    const due = getDepositDue(order, depositPercent);
    const payments = await getCollection(COLLECTIONS.payments);
    const orders = await getCollection(COLLECTIONS.orders);
    const now = new Date();
    const reservation = await orders.updateOne(
      { _id: order._id, userId: new ObjectId(session.id), status: "confirmed", $expr: { $lte: [{ $add: [{ $ifNull: ["$paymentReservedTotal", 0] }, amount] }, due] } },
      { $inc: { paymentReservedTotal: amount }, $set: { paymentStatus: "pending_review", depositPercent, depositDue: due, updatedAt: now } }
    );
    if (!reservation.modifiedCount) return NextResponse.json({ error: "This payment would exceed the remaining deposit due. Refresh the page and try again." }, { status: 409 });
    const transactionKey = method + ":" + transactionId.toLowerCase();
    try { await payments.createIndex({ transactionKey: 1 }, { unique: true, name: "unique_payment_transaction" }); } catch (indexError) { console.error("Payment transaction index setup failed:", indexError); }
    const payment = {
      orderId: order._id, orderNumber: order.orderNumber, userId: order.userId,
      method, methodLabel: methodConfig.label, senderNumber, transactionId, transactionKey,
      amount, currency: "BDT", status: "pending",
      customer: { name: session.name || "", email: session.email || "" },
      createdAt: now, updatedAt: now,
    };
    try {
      const result = await payments.insertOne(payment);
      await createNotification({ userId: order.userId, type: "payment_submitted", title: "Payment submitted", message: `Your ৳${amount.toLocaleString("en-BD")} payment for ${order.orderNumber} is awaiting verification.`, metadata: { orderId: String(order._id), paymentId: String(result.insertedId) } });
      return NextResponse.json({ success: true, payment: { ...payment, _id: String(result.insertedId), orderId: String(order._id), userId: String(order.userId), createdAt: now.toISOString() } }, { status: 201 });
    } catch (error) {
      await orders.updateOne({ _id: order._id }, { $inc: { paymentReservedTotal: -amount }, $set: { updatedAt: new Date() } });
      if (error?.code === 11000) return NextResponse.json({ error: "This transaction/reference ID has already been submitted." }, { status: 409 });
      throw error;
    }
  } catch (error) {
    console.error("Payment submission failed:", error);
    return NextResponse.json({ error: "Could not submit your payment. Please try again." }, { status: 500 });
  }
}
