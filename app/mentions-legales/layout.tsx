import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Mentions légales | Sphorix France", "L’éditeur et l’hébergeur du site sphorix.fr.", "/mentions-legales");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
