import type { Metadata } from "next";

import { articles } from "@/content/blog/articles";
import Footer from "@/sections/Footer";
import Navbar from "@/sections/Navbar";

export const metadata: Metadata = {
  title: "Blog | Sphorix France",
  description: "Des conseils courts pour garder la main sur vos chiffres.",
  alternates: { canonical: "/blog" },
};

// Recalcule la page chaque heure pour faire paraître les articles approuvés à leur date.
export const revalidate = 3600;

export default function BlogPage() {
  const today = new Date().toISOString().slice(0, 10);
  const published = articles.filter((article) => article.approved && article.publishOn <= today);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#FAF8F4] px-4 pb-16 pt-32 text-[#1F2433] sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Le blog</h1>
          <p className="mt-3 text-lg text-[#454B5C]">Des conseils courts pour garder la main sur vos chiffres.</p>
          {published.length === 0 ? (
            <p className="mt-10 rounded-2xl bg-white p-6">Les premiers articles arrivent bientôt.</p>
          ) : (
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {published.map((article) => (
                <article key={article.slug} id={article.slug} className="rounded-2xl border-t-4 border-[#1F2F96] bg-white p-6">
                  <p className="text-sm font-semibold text-[#1F2F96]">{article.topic}</p>
                  <h2 className="mt-2 text-xl font-semibold">{article.title}</h2>
                  <p className="mt-2 text-[#454B5C]">{article.summary}</p>
                  <details className="mt-3">
                    <summary className="cursor-pointer font-semibold text-[#1F2F96]">Lire l’article</summary>
                    {article.body.map((paragraph) => <p key={paragraph} className="mt-3">{paragraph}</p>)}
                  </details>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
