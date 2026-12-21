import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getCollection } from "@/lib/mongodb";
import { COLLECTIONS } from "@/lib/collections";
import { createSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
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
