import type { NextConfig } from "next";

// Permanent (308) redirects. Next.js runs these before proxy.ts, so the
// support.aloshealth.com rules fire before the old support-site rewrite.
// More specific rules come first: the first match wins.
const SITE = "https://www.aloshealth.com";
const SUPPORT_HOST = [{ type: "host" as const, value: "support.aloshealth.com" }];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // --- Old research section → Biblioteca -------------------------------
      {
        source: "/resources/research/tempo-de-cuidar",
        destination: "/blog/alosbooks/estudo-tempo-de-cuidar",
        permanent: true,
      },
      { source: "/resources/research", destination: "/blog", permanent: true },
      { source: "/resources/research/:path*", destination: "/blog", permanent: true },

      // --- Old support site (support.aloshealth.com) → Biblioteca ----------
      {
        source: "/guias-alos/processo-cuidados-nutricionais",
        has: SUPPORT_HOST,
        destination: `${SITE}/blog/alosbooks/processo-cuidado-nutricional-na-alos`,
        permanent: true,
      },
      // Everything else on the support site, including its home page.
      { source: "/:path*", has: SUPPORT_HOST, destination: `${SITE}/blog`, permanent: true },
    ];
  },
};

export default nextConfig;
