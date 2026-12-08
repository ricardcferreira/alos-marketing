// app/robots.ts → www.aloshealth.com/robots.txt

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/blog-shared";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
