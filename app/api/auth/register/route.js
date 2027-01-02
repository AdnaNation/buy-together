import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";
import { createSession } from "@/lib/auth";
import { enforceAuthRateLimit } from "@/lib/auth-rate-limit";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    if (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32) {
      return NextResponse.json({ error: "Authentication is not configured yet. Please contact the site administrator." }, { status: 503 });
    }

    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const accountType = body.accountType === "business" ? "business" : "individual";
    const businessName = String(body.businessName || "").trim();
    const rate = await enforceAuthRateLimit(request, { action: "register", limit: 4, windowMs: 60 * 60 * 1000 });
    if (!rate.allowed) return NextResponse.json({ error: "Too many registration attempts. Please try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json({ error: "Please enter your full name (2–80 characters)." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    if (password.length < 8 || password.length > 128) {
      return NextResponse.json({ error: "Password must be 8–128 characters." }, { status: 400 });
    }
    if (accountType === "business" && (businessName.length < 2 || businessName.length > 120)) {
      return NextResponse.json({ error: "Enter your business name (2–120 characters)." }, { status: 400 });
    }

    const users = await getCollection(COLLECTIONS.users);
    await users.createIndex({ email: 1 }, { unique: true });
    const now = new Date();
    const user = {
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      accountType,
      role: "customer",
      status: "active",
      createdAt: now,
      updatedAt: now,
    };

    const result = await users.insertOne(user);
    try {
      if (accountType === "business") {
        await getCollection(COLLECTIONS.businessProfiles).insertOne({
          userId: result.insertedId,
          businessName,
          createdAt: now,
          updatedAt: now,
          verificationStatus: "unverified",
        });
      }
      const safeUser = { ...user, _id: result.insertedId };
      delete safeUser.passwordHash;
      await createSession(safeUser);
    } catch (error) {
      await users.deleteOne({ _id: result.insertedId });
      await (await getCollection(COLLECTIONS.businessProfiles)).deleteOne({ userId: result.insertedId }).catch(() => {});
      throw error;
    }

    return NextResponse.json({
      user: { name, email, accountType },
      redirectTo: "/dashboard",
    }, { status: 201 });
  } catch (error) {
    if (error?.code === 11000) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }
    console.error("Registration failed:", error);
    return NextResponse.json({ error: "Registration is temporarily unavailable. Please try again." }, { status: 500 });
  }
}
