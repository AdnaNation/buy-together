"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";

const relative = value => {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return Math.floor(seconds / 60) + "m ago";
  if (seconds < 86400) return Math.floor(seconds / 3600) + "h ago";
  return new Date(value).toLocaleDateString("en-BD", { day: "numeric", month: "short" });
};
export default function NotificationBell() {
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/notifications", { cache: "no-store" });
      if (!response.ok) return;
      const data = await response.json();
      setItems(data.notifications || []);
      setUnread(Number(data.unreadCount || 0));
    } catch {}
  }, []);
  useEffect(() => { load(); const timer = setInterval(load, 60000); return () => clearInterval(timer); }, [load]);
  async function markAll() {
    setBusy(true);
    try { const r = await fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ markAll: true }) }); if (r.ok) await load(); } finally { setBusy(false); }
  }
  async function openItem(item) {
    if (!item.readAt) {
      await fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ notificationId: item._id }) });
    }
    setOpen(false);
  }
  return <div className="notification-wrap">
    <button className="notification-trigger" type="button" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"} aria-expanded={open} onClick={() => { setOpen(v => !v); if (!open) load(); }}>
      <Bell size={17}/>{unread > 0 && <span className="notification-count">{unread > 99 ? "99+" : unread}</span>}
    </button>
    {open && <><button className="notification-dismiss" aria-label="Close notifications" onClick={() => setOpen(false)}/><section className="notification-popover">
      <header><strong>Notifications</strong><button type="button" onClick={markAll} disabled={!unread || busy}><CheckCheck size={14}/> Mark all read</button></header>
      <div className="notification-items">{items.length ? items.map(item => <Link key={item._id} href={item.href || "/dashboard/orders"} className={"notification-item " + (!item.readAt ? "unread" : "")} onClick={() => openItem(item)}><span className="notification-item-title">{item.title}</span><span>{item.message}</span><small>{relative(item.createdAt)}</small></Link>) : <p className="notification-empty">You're all caught up. New order and payment updates will appear here.</p>}</div>
      <footer><Link href="/dashboard/orders" onClick={() => setOpen(false)}>View your orders</Link></footer>
    </section></>}
  </div>;
}
