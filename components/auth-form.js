"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, LoaderCircle, ShieldCheck } from "lucide-react";

export default function AuthForm({ mode = "login" }) {
  const isRegister = mode === "register";
  const [accountType, setAccountType] = useState("individual");
  const [form, setForm] = useState({ name: "", email: "", password: "", businessName: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`/api/auth/${isRegister ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, accountType }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Something went wrong.");
      window.location.assign(data.redirectTo || "/dashboard");
    } catch (err) {
      setError(err.message || "Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link href="/" className="auth-brand">buy<span>together</span></Link>
        <p className="eyebrow">{isRegister ? "CREATE YOUR ACCOUNT" : "WELCOME BACK"}</p>
        <h1>{isRegister ? "Start buying together." : "Log in to your account."}</h1>
        <p className="auth-intro">{isRegister ? "Join group campaigns or manage purchases for your business." : "See your group buys, orders and account details."}</p>

        {isRegister && (
          <div className="account-type-switch" aria-label="Account type">
            <button type="button" className={accountType === "individual" ? "selected" : ""} onClick={() => setAccountType("individual")}>Individual</button>
            <button type="button" className={accountType === "business" ? "selected" : ""} onClick={() => setAccountType("business")}>Business</button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {isRegister && <label>Full name<input required minLength={2} maxLength={80} autoComplete="name" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Your name" /></label>}
          {isRegister && accountType === "business" && <label>Business name<input required minLength={2} maxLength={120} value={form.businessName} onChange={(e) => update("businessName", e.target.value)} placeholder="Your shop or company" /></label>}
          <label>Email address<input required type="email" autoComplete="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" /></label>
          <label>Password<input required type="password" minLength={isRegister ? 8 : 1} maxLength={128} autoComplete={isRegister ? "new-password" : "current-password"} value={form.password} onChange={(e) => update("password", e.target.value)} placeholder={isRegister ? "At least 8 characters" : "Your password"} /></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? <LoaderCircle className="spin" size={17} /> : <>{isRegister ? "Create account" : "Log in"} <ArrowRight size={16} /></>}</button>
        </form>
        <p className="auth-switch">{isRegister ? "Already have an account?" : "New to Buy Together?"} <Link href={isRegister ? "/login" : "/register"}>{isRegister ? "Log in" : "Create an account"}</Link></p>
        <p className="auth-security"><ShieldCheck size={15} /> Your password is securely hashed and never stored as plain text.</p>
      </section>
    </main>
  );
}
