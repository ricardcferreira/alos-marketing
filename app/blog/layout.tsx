// app/blog/layout.tsx
//
// Shared frame for the Biblioteca: hub (/blog) and articles
// (/blog/alosbooks/[slug]). Reuses the site footer.

import BlogHeader from "@/components/blog/BlogHeader";
import Footer from "@/components/home-page/Foot";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-cream-light">
      <BlogHeader />
      <main className="flex-1 pt-4">{children}</main>
      <Footer />
    </div>
  );
}
