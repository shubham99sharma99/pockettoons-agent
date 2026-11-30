"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const TABS = [
  { href: "/", label: "Home" },
  { href: "/ask", label: "Ask" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/metrics", label: "Metrics" },
  { href: "/schema", label: "Schema" },
  { href: "/sql", label: "SQL" },
  { href: "/eval", label: "Eval" },
  { href: "/audit", label: "Audit" },
  { href: "/writeups", label: "Writeups" },
];

export default function Nav() {
  const path = usePathname();
  return (
    <nav className="tabs" aria-label="Main">
      {TABS.map((l) => (
        <Link key={l.href} href={l.href} className={path === l.href ? "active" : ""} aria-current={path === l.href ? "page" : undefined}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
