"use client";

import { useState } from "react";
import { LogOut, LoaderCircle } from "lucide-react";

export default function LogoutButton() {
  const [loading, setLoading] = useState(false);
  async function logout() {
    setLoading(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Logout failed");
      window.location.assign("/");
    } catch {
      setLoading(false);
    }
  }
  return <button className="logout-button" type="button" onClick={logout} disabled={loading}>{loading ? <LoaderCircle size={15} className="spin" /> : <LogOut size={15} />} Log out</button>;
}
