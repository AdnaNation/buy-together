import { NextResponse } from "next/server";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";
import { requireAdmin, campaignToClient } from "@/lib/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function slugify(value) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

function validate(body) {
  const name = String(body.name || "").trim();
  const description = String(body.description || "").trim();
  const category = String(body.category || "").trim();
  const image = String(body.image || "").trim();
  const price = Number(body.price);
  const moq = Number(body.moq);
  const maxQuantity = Number(body.maxQuantity);
  const deadline = new Date(body.deadline);
  const status = ["draft", "published", "paused", "cancelled"].includes(body.status) ? body.status : "draft";
  if (name.length < 3 || name.length > 120) return { error: "Campaign name must be 3–120 characters." };
  if (description.length < 20 || description.length > 3000) return { error: "Description must be 20–3,000 characters." };
  if (category.length < 2 || category.length > 60) return { error: "Enter a valid category." };
  if (!Number.isFinite(price) || price < 1 || price > 10000000) return { error: "Enter a valid estimated price in BDT." };
  if (!Number.isInteger(moq) || moq < 1 || moq > 1000000) return { error: "MOQ must be a whole number greater than zero." };
  if (!Number.isInteger(maxQuantity) || maxQuantity < moq || maxQuantity > 10000000) return { error: "Maximum quantity must be at least the MOQ." };
  if (!Number.isFinite(deadline.getTime()) || deadline <= new Date()) return { error: "Choose a future campaign deadline." };
  if (image && (!/^https:\/\//i.test(image) || image.length > 1000)) return { error: "Image must be a valid HTTPS URL." };
  const slug = slugify(name) || "campaign-" + Date.now();
  return { value: { name, description, category, image, price, moq, maxQuantity, deadline, status, slug } };
}

export async function GET() {
  try {
    const { user } = await requireAdmin();
    if (!user) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const collection = await getCollection(COLLECTIONS.campaigns);
    const campaigns = await collection.find({}).sort({ updatedAt: -1 }).limit(200).toArray();
    return NextResponse.json({ campaigns: campaigns.map(campaignToClient) });
  } catch (error) {
    console.error("Admin campaign list failed:", error);
    return NextResponse.json({ error: "Could not load campaigns." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user } = await requireAdmin();
    if (!user) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const body = await request.json();
    const validated = validate(body);
    if (validated.error) return NextResponse.json({ error: validated.error }, { status: 400 });
    const campaigns = await getCollection(COLLECTIONS.campaigns);
    await campaigns.createIndex({ slug: 1 }, { unique: true });
    const duplicate = await campaigns.findOne({ slug: validated.value.slug });
    if (duplicate) return NextResponse.json({ error: "A campaign with this name already exists. Choose a different name." }, { status: 409 });
    const now = new Date();
    const document = {
      ...validated.value,
      quantityCommitted: 0,
      participantCount: 0,
      createdBy: user._id,
      createdAt: now,
      updatedAt: now,
    };
    const result = await campaigns.insertOne(document);
    return NextResponse.json({ campaign: campaignToClient({ ...document, _id: result.insertedId }) }, { status: 201 });
  } catch (error) {
    if (error?.code === 11000) return NextResponse.json({ error: "A campaign with this name already exists." }, { status: 409 });
    console.error("Campaign creation failed:", error);
    return NextResponse.json({ error: "Could not create campaign." }, { status: 500 });
  }
}
