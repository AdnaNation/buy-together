import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";

export async function getPublishedCampaigns() {
  const campaigns = await getCollection(COLLECTIONS.campaigns);
  const items = await campaigns
    .find({ status: "published", deadline: { $gt: new Date() } })
    .sort({ createdAt: -1 })
    .limit(60)
    .toArray();
  return items.map((item) => {
    const remaining = Math.max(0, Math.ceil((new Date(item.deadline).getTime() - Date.now()) / 86400000));
    const committed = Number(item.quantityCommitted || 0);
    return {
      slug: item.slug,
      name: item.name,
      category: item.category,
      price: "৳ " + Number(item.price).toLocaleString("en-BD"),
      joined: committed,
      target: Number(item.moq),
      days: remaining,
      image: item.image || "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=85",
      tag: "Live campaign",
      isLive: true,
      description: item.description,
      moq: Number(item.moq),
      maxQuantity: Number(item.maxQuantity),
      rawPrice: Number(item.price),
      deadline: item.deadline,
    };
  });
}

export async function getPublishedCampaignBySlug(slug) {
  return getCollection(COLLECTIONS.campaigns).then((collection) =>
    collection.findOne({ slug, status: "published", deadline: { $gt: new Date() } })
  );
}
