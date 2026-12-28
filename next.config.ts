import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Anciennes pages de services, réunies sur /services (redirection temporaire tant que la refonte n’est pas validée).
  async redirects() {
    return [
      // Pages de vente en ligne supprimées avec la boutique.
      { source: "/cgv", destination: "/mentions-legales", permanent: false },
      { source: "/politique-remboursement", destination: "/mentions-legales", permanent: false },
      { source: "/facture-electronique", destination: "/services#facture-electronique", permanent: false },
      { source: "/services/creation-site-internet", destination: "/services", permanent: false },
      { source: "/services/design-web-ui-ux", destination: "/services", permanent: false },
      { source: "/services/applications-web-sur-mesure", destination: "/services", permanent: false },
      { source: "/services/gestion-entreprise", destination: "/services", permanent: false },
      { source: "/services/tableaux-de-bord-suivi-activite", destination: "/services", permanent: false },
      { source: "/services/activites-comptables", destination: "/services", permanent: false },
    ];
  },
};

export default nextConfig;
