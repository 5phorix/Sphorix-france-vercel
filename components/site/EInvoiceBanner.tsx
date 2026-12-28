import Link from "next/link";

export default function EInvoiceBanner() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#FFF1D2] p-6">
      <div>
        <h3 className="text-xl font-semibold">Facture électronique : êtes-vous prêt ?</h3>
        <p className="mt-1 text-[#454B5C]">Depuis septembre 2026, vous devez pouvoir la recevoir. En septembre 2027, les TPE et micro-entreprises devront aussi l’émettre.</p>
      </div>
      <Link href="/services#facture-electronique" className="rounded-lg bg-[#1F2F96] px-5 py-3 font-semibold text-white hover:bg-[#17247A]">Faire le point</Link>
    </div>
  );
}
