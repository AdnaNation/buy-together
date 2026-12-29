import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";

export async function createNotification({ userId, type, title, message, href = "/dashboard/orders", metadata = {} }) {
  if (!userId) return;
  try {
    await getCollection(COLLECTIONS.notifications).insertOne({
      userId, type: String(type || "update").slice(0, 40),
      title: String(title || "Account update").slice(0, 120),
      message: String(message || "").slice(0, 400),
      href: String(href || "/dashboard/orders").slice(0, 300),
      metadata, readAt: null, createdAt: new Date(),
    });
  } catch (error) {
    console.error("Notification creation failed:", error);
  }
}
