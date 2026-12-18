"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { getJson } from "@/lib/clientApi";
import type { Usage } from "@/lib/types";

const LINKS = [
  ["/", "Home"],
  ["/outreach", "Outreach"],
  ["/impact", "Impact"],
  ["/library", "Library"],
  ["/pricing", "Pricing"],
  ["/settings", "Settings"],
];

export function Header() {
  const pathname = usePathname();
  const [plan, setPlan] = useState<"free" | "pro" | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const explicit = document.documentElement.getAttribute("data-theme");
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(explicit === "dark" || (!explicit && systemDark) ? "dark" : "light");
    getJson<Usage>("/api/usage")
      .then((usage) => setPlan(usage.plan))
      .catch(() => setPlan(null));
  }, [pathname]);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("barta:v1:theme", next);
    setTheme(next);
  }

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link href="/" className="logo" aria-label="BartaFlow home">
          <Logo />
          <span>
            Barta<span className="logo-flow">Flow</span>
          </span>
        </Link>
        <nav className="nav" aria-label="Primary">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        {plan ? (
          <span className="pill">
            <i />
            {plan === "pro" ? "Pro" : "Free"}
          </span>
        ) : null}
        <button type="button" className="btn btn-ghost" onClick={toggleTheme} aria-label="Switch color theme">
          {theme === "dark" ? "Light" : "Dark"}
        </button>
      </div>
    </header>
  );
}
