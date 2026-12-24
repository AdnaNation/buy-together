import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";

export async function requireAdmin() {
  const session = await getSession();
  if (!session?.id || !ObjectId.isValid(session.id)) return { session: null, user: null };
  const users = await getCollection(COLLECTIONS.users);
  const user = await users.findOne(
    { _id: new ObjectId(session.id), status: "active", role: "admin" },
    { projection: { name: 1, email: 1, role: 1 } }
  );
  return { session, user };
}

export function campaignToClient(campaign) {
  return {
    ...campaign,
    _id: String(campaign._id),
    deadline: campaign.deadline instanceof Date ? campaign.deadline.toISOString() : campaign.deadline,
    createdAt: campaign.createdAt instanceof Date ? campaign.createdAt.toISOString() : campaign.createdAt,
    updatedAt: campaign.updatedAt instanceof Date ? campaign.updatedAt.toISOString() : campaign.updatedAt,
  };
}
