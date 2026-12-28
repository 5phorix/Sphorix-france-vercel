-- Poste de travail : clients, demandes, documents, agenda, contrats, déclarations et blog.
-- Accès uniquement par le serveur, après contrôle administrateur.

alter table public.platform_subscribers
  add column if not exists activity text not null default '',
  add column if not exists plan text not null default '',
  add column if not exists accountant_firm text not null default '',
  add column if not exists accountant_contact text not null default '',
  add column if not exists accountant_email text not null default '';

alter table public.contact_leads
  add column if not exists follow_status text not null default 'nouvelle',
  add column if not exists follow_up_on date,
  add column if not exists admin_notes text not null default '';

create table public.client_tools (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.platform_subscribers(id) on delete cascade,
  name text not null,
  usage text not null default '',
  access text not null default '',
  created_at timestamptz not null default now()
);

create table public.client_requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.platform_subscribers(id) on delete cascade,
  title text not null,
  recipient text not null default 'Client',
  status text not null default 'demandé',
  due_date date,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table public.agenda_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date date not null,
  event_time text not null default '',
  kind text not null default 'Rendez-vous',
  client_id uuid references public.platform_subscribers(id) on delete set null,
  done boolean not null default false,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table public.company_contracts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  client_id uuid references public.platform_subscribers(id) on delete set null,
  counterparty text not null default '',
  status text not null default 'brouillon',
  start_date date,
  end_date date,
  amount numeric(12, 2),
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table public.company_declarations (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organisme text not null default 'URSSAF',
  period text not null default '',
  due_date date not null,
  revenue numeric(12, 2),
  status text not null default 'à faire',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table public.company_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default '',
  expires_on date,
  location text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  topic text not null default '',
  summary text not null default '',
  body text not null default '',
  status text not null default 'brouillon' check (status in ('brouillon', 'approuvé')),
  publish_on date not null,
  created_at timestamptz not null default now()
);

do $$
declare name text;
begin
  foreach name in array array['client_tools', 'client_requests', 'agenda_events', 'company_contracts', 'company_declarations', 'company_documents', 'blog_posts']
  loop
    execute format('alter table public.%I enable row level security', name);
    execute format('revoke all on public.%I from public, anon, authenticated', name);
    execute format('grant select, insert, update, delete on public.%I to service_role', name);
  end loop;
end $$;

grant select, insert, update on public.platform_subscribers to service_role;
grant select, update on public.contact_leads to service_role;
