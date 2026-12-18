"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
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

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <circle cx="9" cy="9" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M9 1.5v2.2M9 14.3v2.2M1.5 9h2.2M14.3 9h2.2M3.4 3.4l1.6 1.6M13 13l1.6 1.6M14.6 3.4 13 5M5 13l-1.6 1.6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M10.2 1.6a6.8 6.8 0 1 0 6.2 9.4A5.6 5.6 0 0 1 10.2 1.6Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

export function Header() {
  const pathname = usePathname();
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const [plan, setPlan] = useState<"free" | "pro">("free");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const explicit = document.documentElement.getAttribute("data-theme");
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(explicit === "dark" || (!explicit && systemDark) ? "dark" : "light");
    getJson<Usage>("/api/usage")
      .then((usage) => setPlan(usage.plan))
      .catch(() => setPlan("free"));
  }, [pathname]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const root = sheetRef.current;
    const items = () => (root ? [...root.querySelectorAll<HTMLElement>("a[href]")] : []);
    items()[0]?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !root) return;
      const list = items();
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (previous && previous !== document.body) previous.focus();
    };
  }, [open]);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("barta:v1:theme", next);
    setTheme(next);
  }

  const links = LINKS.map(([href, label]) => (
    <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
      {label}
    </Link>
  ));

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link href="/" className="logo" aria-label="BartaFlow home">
          <Logo />
          <span>
            Barta<span className="logo-flow">Flow</span>
          </span>
        </Link>
        <nav className="nav nav-desktop" aria-label="Primary">
          {links}
        </nav>
        <span className="pill">
          <i />
          {plan === "pro" ? "Pro" : "Free"}
        </span>
        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        >
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>
        <button
          ref={buttonRef}
          type="button"
          className="icon-btn nav-toggle"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr">{open ? "Close menu" : "Open menu"}</span>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            {open ? (
              <path d="M4 4l10 10M14 4 4 14" fill="none" stroke="currentColor" strokeWidth="1.4" />
            ) : (
              <path d="M3 5h12M3 9h12M3 13h12" fill="none" stroke="currentColor" strokeWidth="1.4" />
            )}
          </svg>
        </button>
      </div>
      {open ? (
        <nav ref={sheetRef} id={menuId} className="nav-sheet" aria-label="Primary">
          {links}
        </nav>
      ) : null}
    </header>
  );
}
