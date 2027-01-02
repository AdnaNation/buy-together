import { createHash } from "node:crypto";
import { getCollection } from "@/lib/mongodb";

const COLLECTION = "authRateLimits";

function getClientAddress(request) {
  const forwarded = request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for") || "";
  return String(forwarded.split(",")[0] || request.headers.get("x-real-ip") || "unknown").trim().slice(0, 100);
}

export async function enforceAuthRateLimit(request, { action, identity = "", limit, windowMs }) {
  const address = getClientAddress(request);
  const normalizedIdentity = String(identity || "").trim().toLowerCase().slice(0, 254);
  const key = createHash("sha256").update(`${action}:${address}:${normalizedIdentity}`).digest("hex");
  const now = new Date();
  const windowStart = new Date(now.getTime() - windowMs);
  const collection = await getCollection(COLLECTION);
  await collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await collection.updateOne({ _id: key }, [{ $set: {
    windowStart: { $cond: [{ $lte: [{ $ifNull: ["$windowStart", new Date(0)] }, windowStart] }, now, "$windowStart"] },
    count: { $cond: [{ $lte: [{ $ifNull: ["$windowStart", new Date(0)] }, windowStart] }, 1, { $add: [{ $ifNull: ["$count", 0] }, 1] }] },
    expiresAt: new Date(now.getTime() + windowMs * 2),
  } }], { upsert: true });
  const record = await collection.findOne({ _id: key }, { projection: { count: 1, windowStart: 1 } });
  return { allowed: Number(record?.count || 0) <= limit, retryAfterSeconds: Math.max(1, Math.ceil((new Date(record?.windowStart || now).getTime() + windowMs - now.getTime()) / 1000)) };
}
