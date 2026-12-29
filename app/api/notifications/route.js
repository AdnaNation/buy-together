import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function currentUser() {
  const session = await getSession();
  return session?.id && ObjectId.isValid(session.id) ? new ObjectId(session.id) : null;
}
export async function GET() {
  try {
    const userId = await currentUser();
    if (!userId) return NextResponse.json({ error: "Please log in." }, { status: 401 });
    const col = await getCollection(COLLECTIONS.notifications);
    const [items, unreadCount] = await Promise.all([
      col.find({ userId }).sort({ createdAt: -1 }).limit(30).toArray(),
      col.countDocuments({ userId, readAt: null }),
    ]);
    return NextResponse.json({ notifications: items.map(x => ({ ...x, _id: String(x._id), createdAt: x.createdAt?.toISOString?.() || x.createdAt, readAt: x.readAt?.toISOString?.() || null })), unreadCount });
  } catch (error) {
    console.error("Notifications load failed:", error);
    return NextResponse.json({ error: "Could not load notifications." }, { status: 500 });
  }
}
export async function PATCH(request) {
  try {
    const userId = await currentUser();
    if (!userId) return NextResponse.json({ error: "Please log in." }, { status: 401 });
    const body = await request.json();
    const col = await getCollection(COLLECTIONS.notifications);
    const now = new Date();
    if (body.markAll === true) {
      await col.updateMany({ userId, readAt: null }, { $set: { readAt: now } });
      return NextResponse.json({ success: true });
    }
    if (!ObjectId.isValid(body.notificationId)) return NextResponse.json({ error: "Invalid notification." }, { status: 400 });
    const result = await col.updateOne({ _id: new ObjectId(body.notificationId), userId }, { $set: { readAt: now } });
    if (!result.matchedCount) return NextResponse.json({ error: "Notification not found." }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Notification update failed:", error);
    return NextResponse.json({ error: "Could not update notification." }, { status: 500 });
  }
}
