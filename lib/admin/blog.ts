import "server-only";

import { articles, type Article } from "@/content/blog/articles";
import { adminDb } from "@/lib/admin/db";
import { todayInParis } from "@/lib/admin/resources";

/** Articles approuvés et arrivés à leur date : ceux du dépôt et ceux rédigés dans l'admin. */
export async function publishedArticles(): Promise<Article[]> {
  const today = todayInParis();
  const local = articles.filter((article) => article.approved && article.publishOn <= today);
  try {
    const { data, error } = await adminDb()
      .from("blog_posts")
      .select("slug, topic, title, summary, body, publish_on")
      .eq("status", "approuvé")
      .lte("publish_on", today)
      .order("publish_on", { ascending: false });
    if (error) return local;
    return [
      ...(data ?? []).map((post) => ({ ...post, body: String(post.body).split(/\n\s*\n/).filter(Boolean), approved: true, publishOn: post.publish_on }) as Article),
      ...local,
    ];
  } catch {
    return local;
  }
}
