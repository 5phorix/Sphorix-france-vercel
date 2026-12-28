-- Archive des factures de l'entreprise. Accès uniquement par le serveur, après contrôle administrateur.
-- Aucune suppression n'est accordée : les factures se conservent au moins 10 ans.
create table public.company_invoices (
  id uuid primary key default gen_random_uuid(),
  direction text not null check (direction in ('sale', 'purchase')),
  party_name text not null check (char_length(btrim(party_name)) between 1 and 160),
  invoice_number text not null check (char_length(btrim(invoice_number)) between 1 and 80),
  invoice_date date not null,
  amount_ttc numeric(12, 2) not null,
  original_name text not null check (char_length(original_name) between 1 and 255),
  storage_path text not null unique,
  mime_type text not null,
  file_size integer not null check (file_size between 1 and 4194304),
  sha256 text not null unique check (sha256 ~ '^[0-9a-f]{64}$'),
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

create index company_invoices_date_idx on public.company_invoices (invoice_date desc);

alter table public.company_invoices enable row level security;
revoke all on public.company_invoices from public, anon, authenticated, service_role;
grant select, insert on public.company_invoices to service_role;

insert into storage.buckets (id, name, public, file_size_limit)
values ('company-invoices-private', 'company-invoices-private', false, 4194304)
on conflict (id) do nothing;
