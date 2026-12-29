-- Saha360 Faz 3 şema.
-- Supabase SQL editöründe önce bu dosya, sonra supabase/rls.sql çalıştırılır.
-- Hizmet rolü anahtarı kullanılmaz.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint profiles_full_name_len check (char_length(btrim(full_name)) between 1 and 120),
  constraint profiles_role_known check (role in ('admin', 'santiye_sefi', 'calisan'))
);

create table public.sites (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text not null default '',
  status text not null default 'planli',
  start_date date,
  description text not null default '',
  created_at timestamptz not null default now(),
  constraint sites_name_len check (char_length(btrim(name)) between 1 and 160),
  constraint sites_location_len check (char_length(location) <= 160),
  constraint sites_description_len check (char_length(description) <= 2000),
  constraint sites_status_known check (status in ('planli', 'devam', 'tamamlandi'))
);

create table public.site_members (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint site_members_pair unique (site_id, user_id)
);

create index site_members_user_id_idx on public.site_members (user_id);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  title text not null,
  body text not null,
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint announcements_title_len check (char_length(btrim(title)) between 1 and 160),
  constraint announcements_body_len check (char_length(btrim(body)) between 1 and 4000)
);

create index announcements_site_id_idx on public.announcements (site_id);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  title text not null,
  description text not null default '',
  assignee_id uuid references public.profiles (id) on delete restrict,
  status text not null default 'bekliyor',
  due_date date,
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint tasks_title_len check (char_length(btrim(title)) between 1 and 160),
  constraint tasks_description_len check (char_length(description) <= 2000),
  constraint tasks_status_known check (status in ('bekliyor', 'devam', 'tamamlandi'))
);

create index tasks_site_id_assignee_id_idx on public.tasks (site_id, assignee_id);

create table public.daily_reports (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  report_date date not null,
  summary text not null,
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint daily_reports_summary_len check (char_length(btrim(summary)) between 1 and 4000),
  constraint daily_reports_site_date_key unique (site_id, report_date)
);

create index daily_reports_site_id_idx on public.daily_reports (site_id, report_date);

create table public.materials (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  name text not null,
  unit text not null,
  quantity numeric(12, 2) not null default 0,
  created_at timestamptz not null default now(),
  constraint materials_name_len check (char_length(btrim(name)) between 1 and 160),
  constraint materials_unit_len check (char_length(btrim(unit)) between 1 and 20),
  constraint materials_quantity_nonnegative check (quantity >= 0)
);

create index materials_site_id_idx on public.materials (site_id);
create unique index materials_site_name_unit_key
  on public.materials (site_id, lower(btrim(name)), lower(btrim(unit)));

create table public.material_requests (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  material_name text not null,
  quantity numeric(12, 2) not null,
  unit text not null,
  status text not null default 'beklemede',
  note text not null default '',
  requested_by uuid not null references public.profiles (id) on delete restrict,
  reviewed_by uuid references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint material_requests_name_len check (char_length(btrim(material_name)) between 1 and 160),
  constraint material_requests_unit_len check (char_length(btrim(unit)) between 1 and 20),
  constraint material_requests_quantity_positive check (quantity > 0),
  constraint material_requests_note_len check (char_length(note) <= 500),
  constraint material_requests_status_known check (status in ('beklemede', 'onaylandi', 'reddedildi'))
);

create index material_requests_site_id_idx on public.material_requests (site_id);

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  material_id uuid not null references public.materials (id) on delete restrict,
  direction text not null,
  quantity numeric(12, 2) not null,
  note text not null default '',
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint stock_movements_direction_known check (direction in ('giris', 'cikis')),
  constraint stock_movements_quantity_positive check (quantity > 0),
  constraint stock_movements_note_len check (char_length(note) <= 500)
);

create index stock_movements_site_id_idx on public.stock_movements (site_id);

create table public.finance_entries (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  kind text not null,
  amount numeric(14, 2) not null,
  category text not null,
  entry_date date not null,
  note text not null default '',
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint finance_entries_kind_known check (kind in ('gelir', 'gider')),
  constraint finance_entries_amount_positive check (amount > 0),
  constraint finance_entries_category_len check (char_length(btrim(category)) between 1 and 80),
  constraint finance_entries_note_len check (char_length(note) <= 500)
);

create index finance_entries_site_id_entry_date_idx on public.finance_entries (site_id, entry_date);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  storage_path text not null unique,
  file_name text not null,
  mime text not null,
  size_bytes bigint not null,
  uploaded_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint documents_path_site check (
    split_part(storage_path, '/', 1) = site_id::text
    and storage_path ~ '^[0-9a-f-]{36}/[A-Za-z0-9][A-Za-z0-9._-]{0,127}$'
    and position('..' in storage_path) = 0
  ),
  constraint documents_file_name_len check (
    char_length(btrim(file_name)) between 1 and 200
    and position('/' in file_name) = 0
    and position(chr(92) in file_name) = 0
  ),
  constraint documents_mime_known check (
    mime in ('image/jpeg', 'image/png', 'image/webp', 'application/pdf')
  ),
  constraint documents_size_limit check (size_bytes between 1 and 20971520)
);

create index documents_site_id_idx on public.documents (site_id);

alter table public.profiles enable row level security;
alter table public.sites enable row level security;
alter table public.site_members enable row level security;
alter table public.announcements enable row level security;
alter table public.tasks enable row level security;
alter table public.daily_reports enable row level security;
alter table public.materials enable row level security;
alter table public.material_requests enable row level security;
alter table public.stock_movements enable row level security;
alter table public.finance_entries enable row level security;
alter table public.documents enable row level security;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-files',
  'site-files',
  false,
  20971520,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
