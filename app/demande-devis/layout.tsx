import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Demander un devis | Sphorix France", "Décrivez votre activité et votre besoin : nous préparons une proposition adaptée.", "/demande-devis");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
