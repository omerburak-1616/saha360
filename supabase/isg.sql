-- Saha360 Faz 9 iş güvenliği kayıtları.
-- schema.sql ve rls.sql çalıştıktan sonra bu dosya çalıştırılır.
-- Yetki bu politikalardadır. Arayüzdeki menü yetki sayılmaz.

create table public.isg_checklists (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  site_id uuid not null references public.sites (id),
  title text not null,
  status text not null default 'acik',
  created_by uuid not null references public.profiles (id),
  constraint isg_checklists_title_len check (char_length(btrim(title)) between 1 and 160),
  constraint isg_checklists_status_known check (status in ('acik', 'tamamlandi'))
);

create index isg_checklists_site_status_idx
  on public.isg_checklists (site_id, status);

create table public.isg_checklist_items (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  site_id uuid not null references public.sites (id),
  checklist_id uuid not null references public.isg_checklists (id) on delete cascade,
  label text not null,
  is_done boolean not null default false,
  done_by uuid references public.profiles (id),
  sort_order integer not null,
  constraint isg_checklist_items_label_len check (char_length(btrim(label)) between 1 and 200),
  constraint isg_checklist_items_sort check (sort_order between 1 and 30),
  constraint isg_checklist_items_sort_unique unique (checklist_id, sort_order),
  constraint isg_checklist_items_done_by check (
    (is_done = false and done_by is null) or (is_done = true and done_by is not null)
  )
);

create index isg_checklist_items_site_list_idx
  on public.isg_checklist_items (site_id, checklist_id, sort_order);

create table public.isg_hazards (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  site_id uuid not null references public.sites (id),
  title text not null,
  description text not null,
  place text not null,
  level text not null,
  status text not null default 'acik',
  reported_by uuid not null references public.profiles (id),
  constraint isg_hazards_title_len check (char_length(btrim(title)) between 1 and 160),
  constraint isg_hazards_description_len check (char_length(btrim(description)) between 1 and 2000),
  constraint isg_hazards_place_len check (char_length(btrim(place)) between 1 and 160),
  constraint isg_hazards_level_known check (level in ('dusuk', 'orta', 'yuksek')),
  constraint isg_hazards_status_known check (status in ('acik', 'inceleniyor', 'kapatildi'))
);

create index isg_hazards_site_status_idx
  on public.isg_hazards (site_id, status);

create table public.isg_incidents (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  site_id uuid not null references public.sites (id),
  kind text not null,
  title text not null,
  description text not null,
  happened_on date not null,
  status text not null default 'acik',
  reported_by uuid not null references public.profiles (id),
  constraint isg_incidents_kind_known check (kind in ('kaza', 'ramak_kala')),
  constraint isg_incidents_title_len check (char_length(btrim(title)) between 1 and 160),
  constraint isg_incidents_description_len check (char_length(btrim(description)) between 1 and 2000),
  constraint isg_incidents_status_known check (status in ('acik', 'inceleniyor', 'kapatildi')),
  constraint isg_incidents_happened_not_future check (
    happened_on <= (timezone('Europe/Istanbul', now()))::date
  )
);

create index isg_incidents_site_status_idx
  on public.isg_incidents (site_id, status);

create table public.isg_actions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  site_id uuid not null references public.sites (id),
  hazard_id uuid references public.isg_hazards (id),
  incident_id uuid references public.isg_incidents (id),
  title text not null,
  assignee_id uuid not null references public.profiles (id),
  status text not null default 'bekliyor',
  due_date date,
  created_by uuid not null references public.profiles (id),
  constraint isg_actions_title_len check (char_length(btrim(title)) between 1 and 160),
  constraint isg_actions_status_known check (status in ('bekliyor', 'devam', 'tamamlandi')),
  constraint isg_actions_one_parent check (
    (hazard_id is not null and incident_id is null)
    or (hazard_id is null and incident_id is not null)
  )
);

create index isg_actions_site_status_idx
  on public.isg_actions (site_id, assignee_id, status);

create or replace function public.isg_item_on_checklist(target_list uuid, target_site uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.isg_checklists c
    where c.id = target_list
      and c.site_id = target_site
  )
$$;

create or replace function public.isg_member_assignee(target_site uuid, target_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.site_members sm
    join public.profiles p on p.id = sm.user_id
    where sm.site_id = target_site
      and sm.user_id = target_user
      and p.is_active = true
      and p.role in ('calisan', 'santiye_sefi')
  )
$$;

create or replace function public.isg_action_parent_ok(
  target_site uuid,
  target_hazard uuid,
  target_incident uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when target_hazard is not null and target_incident is null then exists (
      select 1
      from public.isg_hazards h
      where h.id = target_hazard
        and h.site_id = target_site
    )
    when target_hazard is null and target_incident is not null then exists (
      select 1
      from public.isg_incidents i
      where i.id = target_incident
        and i.site_id = target_site
    )
    else false
  end
$$;

create or replace function public.guard_isg_checklist()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if public.is_admin() or public.is_site_chief(old.site_id) then
    if new.id is distinct from old.id
      or new.site_id is distinct from old.site_id
      or new.created_by is distinct from old.created_by
      or new.created_at is distinct from old.created_at
    then
      raise exception 'Bu işlem için yetkiniz yok.'
        using errcode = '42501';
    end if;
    return new;
  end if;

  raise exception 'Bu işlem için yetkiniz yok.'
    using errcode = '42501';
end;
$$;

create trigger isg_checklists_guard
before update on public.isg_checklists
for each row
execute function public.guard_isg_checklist();

create or replace function public.guard_isg_checklist_item()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.id is distinct from old.id
    or new.checklist_id is distinct from old.checklist_id
    or new.site_id is distinct from old.site_id
    or new.sort_order is distinct from old.sort_order
    or new.created_at is distinct from old.created_at
  then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  if public.is_admin() or public.is_site_chief(old.site_id) then
    if new.is_done is distinct from old.is_done or new.done_by is distinct from old.done_by then
      if new.is_done then
        if new.done_by is distinct from auth.uid() then
          raise exception 'Bu işlem için yetkiniz yok.'
            using errcode = '42501';
        end if;
      elsif new.done_by is not null then
        raise exception 'Bu işlem için yetkiniz yok.'
          using errcode = '42501';
      end if;
    end if;
    return new;
  end if;

  if public.app_role() = 'calisan' and public.is_site_member(old.site_id) then
    if new.label is distinct from old.label
      or old.is_done
      or new.is_done is distinct from true
      or new.done_by is distinct from auth.uid()
    then
      raise exception 'Bu işlem için yetkiniz yok.'
        using errcode = '42501';
    end if;
    return new;
  end if;

  raise exception 'Bu işlem için yetkiniz yok.'
    using errcode = '42501';
end;
$$;

create trigger isg_checklist_items_guard
before update on public.isg_checklist_items
for each row
execute function public.guard_isg_checklist_item();

create or replace function public.guard_isg_hazard()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if not (public.is_admin() or public.is_site_chief(old.site_id)) then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  if new.id is distinct from old.id
    or new.site_id is distinct from old.site_id
    or new.title is distinct from old.title
    or new.description is distinct from old.description
    or new.place is distinct from old.place
    or new.level is distinct from old.level
    or new.reported_by is distinct from old.reported_by
    or new.created_at is distinct from old.created_at
  then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

create trigger isg_hazards_guard
before update on public.isg_hazards
for each row
execute function public.guard_isg_hazard();

create or replace function public.guard_isg_incident()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if not (public.is_admin() or public.is_site_chief(old.site_id)) then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  if new.id is distinct from old.id
    or new.site_id is distinct from old.site_id
    or new.kind is distinct from old.kind
    or new.title is distinct from old.title
    or new.description is distinct from old.description
    or new.happened_on is distinct from old.happened_on
    or new.reported_by is distinct from old.reported_by
    or new.created_at is distinct from old.created_at
  then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

create trigger isg_incidents_guard
before update on public.isg_incidents
for each row
execute function public.guard_isg_incident();

create or replace function public.guard_isg_action()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.id is distinct from old.id
    or new.site_id is distinct from old.site_id
    or new.hazard_id is distinct from old.hazard_id
    or new.incident_id is distinct from old.incident_id
    or new.title is distinct from old.title
    or new.assignee_id is distinct from old.assignee_id
    or new.due_date is distinct from old.due_date
    or new.created_by is distinct from old.created_by
    or new.created_at is distinct from old.created_at
  then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  if public.is_admin() or public.is_site_chief(old.site_id) then
    return new;
  end if;

  if public.app_role() = 'calisan'
    and old.assignee_id = auth.uid()
    and public.is_site_member(old.site_id)
  then
    return new;
  end if;

  raise exception 'Bu işlem için yetkiniz yok.'
    using errcode = '42501';
end;
$$;

create trigger isg_actions_guard
before update on public.isg_actions
for each row
execute function public.guard_isg_action();

alter table public.isg_checklists enable row level security;
alter table public.isg_checklist_items enable row level security;
alter table public.isg_hazards enable row level security;
alter table public.isg_incidents enable row level security;
alter table public.isg_actions enable row level security;

create policy isg_checklists_select
on public.isg_checklists
for select
to authenticated
using (public.is_admin() or public.is_site_member(site_id));

create policy isg_checklists_insert
on public.isg_checklists
for insert
to authenticated
with check (
  created_by = auth.uid()
  and status = 'acik'
  and (public.is_admin() or public.is_site_chief(site_id))
);

create policy isg_checklists_update
on public.isg_checklists
for update
to authenticated
using (public.is_admin() or public.is_site_chief(site_id))
with check (public.is_admin() or public.is_site_chief(site_id));

create policy isg_checklists_delete
on public.isg_checklists
for delete
to authenticated
using (public.is_admin() or public.is_site_chief(site_id));

create policy isg_checklist_items_select
on public.isg_checklist_items
for select
to authenticated
using (public.is_admin() or public.is_site_member(site_id));

create policy isg_checklist_items_insert
on public.isg_checklist_items
for insert
to authenticated
with check (
  is_done = false
  and done_by is null
  and (public.is_admin() or public.is_site_chief(site_id))
  and public.isg_item_on_checklist(checklist_id, site_id)
);

create policy isg_checklist_items_update
on public.isg_checklist_items
for update
to authenticated
using (
  public.is_admin()
  or public.is_site_chief(site_id)
  or (
    public.is_site_member(site_id)
    and public.app_role() = 'calisan'
    and is_done = false
  )
)
with check (
  public.is_admin()
  or public.is_site_chief(site_id)
  or (
    public.is_site_member(site_id)
    and public.app_role() = 'calisan'
    and is_done = true
    and done_by = auth.uid()
  )
);

create policy isg_checklist_items_delete
on public.isg_checklist_items
for delete
to authenticated
using (public.is_admin() or public.is_site_chief(site_id));

create policy isg_hazards_select
on public.isg_hazards
for select
to authenticated
using (public.is_admin() or public.is_site_member(site_id));

create policy isg_hazards_insert
on public.isg_hazards
for insert
to authenticated
with check (
  reported_by = auth.uid()
  and status = 'acik'
  and (public.is_admin() or public.is_site_member(site_id))
);

create policy isg_hazards_update
on public.isg_hazards
for update
to authenticated
using (public.is_admin() or public.is_site_chief(site_id))
with check (public.is_admin() or public.is_site_chief(site_id));

create policy isg_incidents_select
on public.isg_incidents
for select
to authenticated
using (public.is_admin() or public.is_site_member(site_id));

create policy isg_incidents_insert
on public.isg_incidents
for insert
to authenticated
with check (
  reported_by = auth.uid()
  and status = 'acik'
  and (public.is_admin() or public.is_site_member(site_id))
);

create policy isg_incidents_update
on public.isg_incidents
for update
to authenticated
using (public.is_admin() or public.is_site_chief(site_id))
with check (public.is_admin() or public.is_site_chief(site_id));

drop policy if exists isg_actions_select on public.isg_actions;
create policy isg_actions_select
on public.isg_actions
for select
to authenticated
using (
  public.is_admin()
  or public.is_site_chief(site_id)
  or (
    assignee_id = auth.uid()
    and public.is_site_member(site_id)
  )
);

create policy isg_actions_insert
on public.isg_actions
for insert
to authenticated
with check (
  created_by = auth.uid()
  and status = 'bekliyor'
  and (public.is_admin() or public.is_site_chief(site_id))
  and public.isg_member_assignee(site_id, assignee_id)
  and public.isg_action_parent_ok(site_id, hazard_id, incident_id)
);

create policy isg_actions_update
on public.isg_actions
for update
to authenticated
using (
  public.is_admin()
  or public.is_site_chief(site_id)
  or (
    assignee_id = auth.uid()
    and public.is_site_member(site_id)
    and public.app_role() = 'calisan'
  )
)
with check (
  public.is_admin()
  or public.is_site_chief(site_id)
  or (
    assignee_id = auth.uid()
    and public.is_site_member(site_id)
    and public.app_role() = 'calisan'
  )
);

revoke all on function public.isg_item_on_checklist(uuid, uuid) from public, anon;
revoke all on function public.isg_member_assignee(uuid, uuid) from public, anon;
revoke all on function public.isg_action_parent_ok(uuid, uuid, uuid) from public, anon;
revoke all on function public.guard_isg_checklist() from public, anon, authenticated;
revoke all on function public.guard_isg_checklist_item() from public, anon, authenticated;
revoke all on function public.guard_isg_hazard() from public, anon, authenticated;
revoke all on function public.guard_isg_incident() from public, anon, authenticated;
revoke all on function public.guard_isg_action() from public, anon, authenticated;

grant execute on function public.isg_item_on_checklist(uuid, uuid) to authenticated;
grant execute on function public.isg_member_assignee(uuid, uuid) to authenticated;
grant execute on function public.isg_action_parent_ok(uuid, uuid, uuid) to authenticated;

revoke all on table
  public.isg_checklists,
  public.isg_checklist_items,
  public.isg_hazards,
  public.isg_incidents,
  public.isg_actions
from anon, public;

grant select, insert, update, delete on table
  public.isg_checklists,
  public.isg_checklist_items,
  public.isg_hazards,
  public.isg_incidents,
  public.isg_actions
to authenticated;
