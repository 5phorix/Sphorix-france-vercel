import PlatformMarquee from "@/components/site/PlatformMarquee";

// Noms en texte uniquement : pas de logos de marques tierces.
const names = ["Tiime", "Pennylane", "Indy", "Abby", "Sage", "EBP", "Cegid", "Evoliz", "Sinao", "Henrri", "Factomos", "Freebe", "Axonaut", "Sellsy", "Odoo", "Dolibarr", "Zoho Books", "Microsoft Dynamics 365", "SAP", "Qonto", "Dext"];

export default function PlatformStrip() {
  return (
    <div className="mt-8">
      <PlatformMarquee names={names} />
      <p className="mt-4 text-center text-sm text-[#5D6272]">Les noms des plateformes appartiennent à leurs propriétaires. Sphorix France n’est partenaire d’aucune de ces plateformes.</p>
    </div>
  );
}
