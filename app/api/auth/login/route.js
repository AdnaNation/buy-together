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
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const rate = await enforceAuthRateLimit(request, { action: "login", identity: email, limit: 5, windowMs: 15 * 60 * 1000 });
    if (!rate.allowed) return NextResponse.json({ error: "Too many login attempts. Please try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
    if (!email || !password) {
      return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
    }

    const users = await getCollection(COLLECTIONS.users);
    const user = await users.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.passwordHash || ""))) {
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }
    if (user.status !== "active") {
      return NextResponse.json({ error: "This account is not currently active. Contact support." }, { status: 403 });
    }

    await createSession(user);
    return NextResponse.json({
      user: { name: user.name, email: user.email, accountType: user.accountType },
      redirectTo: "/dashboard",
    });
  } catch (error) {
    console.error("Login failed:", error);
    return NextResponse.json({ error: "Login is temporarily unavailable. Please try again." }, { status: 500 });
  }
}
