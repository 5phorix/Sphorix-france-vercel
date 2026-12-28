import Link from "next/link";
import { notFound } from "next/navigation";

import { publishedArticles } from "@/lib/admin/blog";
import { pageMetadata, siteUrl } from "@/lib/seo";
import Footer from "@/sections/Footer";
import Navbar from "@/sections/Navbar";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };
const find = async (slug: string) => (await publishedArticles()).find((article) => article.slug === slug);

export async function generateMetadata({ params }: Props) {
  const article = await find((await params).slug);
  return article ? pageMetadata(`${article.title} | Sphorix France`, article.summary.slice(0, 160), `/blog/${article.slug}`) : {};
}

export default async function ArticlePage({ params }: Props) {
  const article = await find((await params).slug);
  if (!article) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.summary,
    datePublished: article.publishOn,
    url: `${siteUrl}/blog/${article.slug}`,
    author: { "@type": "Organization", name: "Sphorix France", url: siteUrl },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Navbar />
      <main className="min-h-screen bg-[#FAF8F4] px-4 pb-16 pt-32 text-[#1F2433] sm:px-6">
        <article className="mx-auto max-w-2xl">
          <Link href="/blog" className="text-sm font-semibold text-[#1F2F96] underline">Tous les articles</Link>
          <h1 className="mt-4 text-4xl font-bold tracking-tight">{article.title}</h1>
          <p className="mt-4 text-lg text-[#454B5C]">{article.summary}</p>
          {article.body.map((paragraph, i) => <p key={i} className="mt-4">{paragraph}</p>)}
        </article>
      </main>
      <Footer />
    </>
  );
}
