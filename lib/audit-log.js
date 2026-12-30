import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";

// Audit writes are best-effort so a logging outage never blocks an operational action.
export async function createAdminAuditLog({ admin, action, entityType, entityId, summary, metadata = {} }) {
  try {
    if (!admin?._id || !action || !entityType || !summary) return;
    const collection = await getCollection(COLLECTIONS.auditLogs);
    await collection.insertOne({
      adminId: admin._id,
      adminName: String(admin.name || "Admin").slice(0, 120),
      adminEmail: String(admin.email || "").slice(0, 200),
      action: String(action).slice(0, 80),
      entityType: String(entityType).slice(0, 80),
      entityId: String(entityId || "").slice(0, 120),
      summary: String(summary).slice(0, 500),
      metadata: metadata && typeof metadata === "object" ? metadata : {},
      createdAt: new Date(),
    });
  } catch (error) {
    console.error("Admin audit log write failed:", error);
  }
}
