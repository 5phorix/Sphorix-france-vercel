import Link from "next/link";

const links = [
  ["Aujourd’hui", "/administration"],
  ["Demandes", "/administration/demandes"],
  ["Clients", "/administration/clients"],
  ["Logiciels", "/administration/logiciels"],
  ["Documents demandés", "/administration/documents-demandes"],
  ["Espace client", "/administration/suivi-clients"],
  ["Agenda", "/administration/agenda"],
  ["Factures", "/administration/factures"],
  ["Contrats", "/administration/contrats"],
  ["Déclarations", "/administration/declarations"],
  ["Documents internes", "/administration/documents-internes"],
  ["Blog", "/administration/blog"],
  ["Assistant", "/administration/chatbot"],
];

export default function AdminShell({ active, children }: { active: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      <nav aria-label="Administration" className="flex shrink-0 gap-1 overflow-x-auto bg-[#101B4A] p-3 lg:w-56 lg:flex-col">
        <p className="hidden px-3 py-3 font-bold text-white lg:block">Sphorix France</p>
        {links.map(([label, href]) => (
          <Link key={href} href={href} aria-current={active === href ? "page" : undefined} className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium ${active === href ? "bg-white text-[#101B4A]" : "text-slate-200 hover:bg-white/10"}`}>
            {label}
          </Link>
        ))}
      </nav>
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8">{children}</main>
    </div>
  );
}
