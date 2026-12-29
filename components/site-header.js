import Link from "next/link";
import { ArrowUpRight, Boxes, Search, UserRound } from "lucide-react";
import { getSession } from "@/lib/auth";
import LogoutButton from "@/components/logout-button";
import NotificationBell from "@/components/notification-bell";

const links = [
  { href: "/campaigns", label: "Explore campaigns" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#business", label: "For businesses" },
];

export default async function SiteHeader() {
  const session = await getSession();

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand-mark" aria-label="Buy Together home">
          <span className="brand-icon"><Boxes size={19} strokeWidth={2.2} /></span>
          <span>buy<span className="brand-accent">together</span></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
        </nav>
        <div className="header-actions">
          <Link href="/campaigns" className="icon-action" aria-label="Search campaigns"><Search size={18} /></Link>
          {session ? (
            <>
              <NotificationBell />
              <Link href="/dashboard" className="login-link"><UserRound size={16} /> My account</Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="login-link"><UserRound size={16} /> Log in</Link>
              <Link href="/register" className="header-cta">Join a group <ArrowUpRight size={15} /></Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
