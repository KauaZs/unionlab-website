import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private or per-person pages.
      disallow: ["/api/", "/admin", "/auth/", "/profile", "/projects/new", "/projects/*/edit", "/bot/*/estatisticas", "/natal/carta/", "/retrospectiva", "/race/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
