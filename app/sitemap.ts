import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://barta-coral.vercel.app").replace(/\/$/, "");
  const paths = ["", "/outreach", "/impact", "/library", "/pricing", "/checkout", "/settings", "/privacy"];
  return paths.map((path) => ({ url: `${site}${path || "/"}`, changeFrequency: "weekly", priority: path === "" ? 1 : 0.6 }));
}
