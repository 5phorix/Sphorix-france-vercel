import type { Metadata } from "next";

export const siteUrl = "https://www.sphorix.fr";
const ogImage = { url: "/og-image.png", width: 1200, height: 630, alt: "Sphorix France" };

/** Titre, description, adresse officielle et aperçu de partage propres à une page. */
export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "fr_FR", siteName: "Sphorix France", title, description, url: path, images: [ogImage] },
    twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
  };
}
