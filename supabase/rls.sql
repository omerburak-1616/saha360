-- Saha360 Faz 3 satır düzeyi güvenlik.
-- schema.sql çalıştıktan sonra bu dosya çalıştırılır.
-- is_admin ve üyelik işlevleri security definer'dır; aksi halde profil politikası kendi tablosunu tekrar okur.
-- search_path sabittir. İşlevler yalnızca çağıranın kendi kimliğini döndürür.

create or replace function public.app_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select p.role
  from public.profiles p
  where p.id = auth.uid()
    and p.is_active = true
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.app_role() = 'admin', false)
$$;

create or replace function public.is_site_member(target_site uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.site_members sm
    where sm.site_id = target_site
      and sm.user_id = auth.uid()
      and public.app_role() is not null
  )
$$;

create or replace function public.is_site_chief(target_site uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_site_member(target_site)
    and public.app_role() = 'santiye_sefi'
$$;

create or replace function public.storage_site_id(object_name text)
returns uuid
language plpgsql
stable
set search_path = public
as $$
declare
  folder text;
begin
  if object_name is null then
    return null;
  end if;
  folder := (storage.foldername(object_name))[1];
  if folder is null or folder !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return null;
  end if;
  return folder::uuid;
end;
$$;

create or replace function public.guard_task_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if public.app_role() = 'calisan' then
    if new.id is distinct from old.id
      or new.site_id is distinct from old.site_id
      or new.title is distinct from old.title
      or new.description is distinct from old.description
      or new.assignee_id is distinct from old.assignee_id
      or new.due_date is distinct from old.due_date
      or new.created_by is distinct from old.created_by
      or new.created_at is distinct from old.created_at
    then
      raise exception 'Bu işlem için yetkiniz yok.'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_task_assignee()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE'
    and new.assignee_id is not distinct from old.assignee_id
    and new.site_id is not distinct from old.site_id
  then
    return new;
  end if;

  if new.assignee_id is null or not exists (
    select 1
    from public.site_members sm
    join public.profiles p on p.id = sm.user_id
    where sm.site_id = new.site_id
      and sm.user_id = new.assignee_id
      and p.is_active = true
      and p.role in ('calisan', 'santiye_sefi')
  ) then
    raise exception 'Kayıt bulunamadı.'
      using errcode = '23503';
  end if;

  return new;
end;
$$;

alter table public.material_requests
  add column if not exists note text not null default '';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'material_requests_note_len'
      and conrelid = 'public.material_requests'::regclass
  ) then
    alter table public.material_requests
      add constraint material_requests_note_len check (char_length(note) <= 500);
  end if;
end
$$;

create or replace function public.guard_material_request_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if old.status is distinct from 'beklemede' then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  if new.status = 'onaylandi'
    and current_setting('saha.approving_request', true) is distinct from '1'
  then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  if new.status not in ('onaylandi', 'reddedildi') then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  if public.app_role() = 'calisan' then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  if new.id is distinct from old.id
    or new.site_id is distinct from old.site_id
    or new.material_name is distinct from old.material_name
    or new.quantity is distinct from old.quantity
    or new.unit is distinct from old.unit
    or new.note is distinct from old.note
    or new.requested_by is distinct from old.requested_by
    or new.created_at is distinct from old.created_at
    or new.reviewed_by is distinct from auth.uid()
  then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

create or replace function public.guard_material_quantity()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.id is distinct from old.id
    or new.site_id is distinct from old.site_id
    or new.created_at is distinct from old.created_at
  then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  if new.quantity is distinct from old.quantity
    and current_setting('saha.applying_stock', true) is distinct from '1'
  then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

create or replace function public.apply_stock_movement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  next_quantity numeric(12, 2);
begin
  perform set_config('saha.applying_stock', '1', true);

  if new.direction = 'giris' then
    update public.materials
    set quantity = quantity + new.quantity
    where id = new.material_id
      and site_id = new.site_id
    returning quantity into next_quantity;
  elsif new.direction = 'cikis' then
    update public.materials
    set quantity = quantity - new.quantity
    where id = new.material_id
      and site_id = new.site_id
      and quantity >= new.quantity
    returning quantity into next_quantity;
  else
    raise exception 'Kayıt bulunamadı.'
      using errcode = '23503';
  end if;

  if next_quantity is null then
    if new.direction = 'cikis' then
      raise exception 'Stok yeterli değil.'
        using errcode = 'P0001';
    end if;
    raise exception 'Kayıt bulunamadı.'
      using errcode = '23503';
  end if;

  return new;
end;
$$;

create or replace function public.guard_stock_movement_frozen()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  raise exception 'Bu işlem için yetkiniz yok.'
    using errcode = '42501';
end;
$$;

create or replace function public.approve_material_request(request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  req public.material_requests%rowtype;
  mat_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  select *
  into req
  from public.material_requests
  where id = request_id
  for update;

  if not found then
    raise exception 'Kayıt bulunamadı.'
      using errcode = '23503';
  end if;

  if not (public.is_admin() or public.is_site_chief(req.site_id)) then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  if req.status <> 'beklemede' then
    raise exception 'Kayıt bulunamadı.'
      using errcode = '23503';
  end if;

  select m.id
  into mat_id
  from public.materials m
  where m.site_id = req.site_id
    and lower(btrim(m.name)) = lower(btrim(req.material_name))
    and lower(btrim(m.unit)) = lower(btrim(req.unit))
  order by m.created_at
  limit 1
  for update;

  if mat_id is null then
    raise exception 'Kayıt bulunamadı.'
      using errcode = '23503';
  end if;

  insert into public.stock_movements (
    site_id,
    material_id,
    direction,
    quantity,
    note,
    created_by
  )
  values (
    req.site_id,
    mat_id,
    'cikis',
    req.quantity,
    '',
    auth.uid()
  );

  perform set_config('saha.approving_request', '1', true);

  update public.material_requests
  set status = 'onaylandi',
      reviewed_by = auth.uid()
  where id = req.id;
end;
$$;

create or replace function public.create_material(
  p_site_id uuid,
  p_material_name text,
  p_material_unit text,
  p_initial_quantity numeric
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  new_id uuid;
  clean_name text;
  clean_unit text;
begin
  if auth.uid() is null then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  if p_site_id is null or not (public.is_admin() or public.is_site_chief(p_site_id)) then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  clean_name := btrim(coalesce(p_material_name, ''));
  clean_unit := btrim(coalesce(p_material_unit, ''));

  if char_length(clean_name) < 1
    or char_length(clean_name) > 160
    or char_length(clean_unit) < 1
    or char_length(clean_unit) > 20
    or p_initial_quantity is null
    or p_initial_quantity < 0
    or p_initial_quantity > 9999999999.99
  then
    raise exception 'Bilgiler beklenen aralıkta değil.'
      using errcode = '23514';
  end if;

  if exists (
    select 1
    from public.materials m
    where m.site_id = p_site_id
      and lower(btrim(m.name)) = lower(clean_name)
      and lower(btrim(m.unit)) = lower(clean_unit)
  ) then
    raise exception 'Bu kayıt zaten var.'
      using errcode = '23505';
  end if;

  insert into public.materials (site_id, name, unit, quantity)
  values (p_site_id, clean_name, clean_unit, 0)
  returning id into new_id;

  if p_initial_quantity > 0 then
    insert into public.stock_movements (
      site_id,
      material_id,
      direction,
      quantity,
      note,
      created_by
    )
    values (
      p_site_id,
      new_id,
      'giris',
      p_initial_quantity,
      'Başlangıç miktarı',
      auth.uid()
    );
  end if;
end;
$$;

create or replace function public.guard_author()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.id is distinct from old.id
    or new.created_at is distinct from old.created_at
    or to_jsonb(new) ->> 'created_by' is distinct from to_jsonb(old) ->> 'created_by'
    or to_jsonb(new) ->> 'uploaded_by' is distinct from to_jsonb(old) ->> 'uploaded_by'
    or to_jsonb(new) ->> 'requested_by' is distinct from to_jsonb(old) ->> 'requested_by'
  then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create or replace function public.guard_stock_movement_site()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if not exists (
    select 1
    from public.materials m
    where m.id = new.material_id
      and m.site_id = new.site_id
  ) then
    raise exception 'Kayıt bulunamadı.'
      using errcode = '23503';
  end if;
  return new;
end;
$$;

revoke all on function public.app_role() from public, anon;
revoke all on function public.is_admin() from public, anon;
revoke all on function public.is_site_member(uuid) from public, anon;
revoke all on function public.is_site_chief(uuid) from public, anon;
revoke all on function public.storage_site_id(text) from public, anon;
revoke all on function public.guard_task_update() from public, anon, authenticated;
revoke all on function public.guard_task_assignee() from public, anon, authenticated;
revoke all on function public.guard_material_request_update() from public, anon, authenticated;
revoke all on function public.guard_material_quantity() from public, anon, authenticated;
revoke all on function public.guard_stock_movement_site() from public, anon, authenticated;
revoke all on function public.apply_stock_movement() from public, anon, authenticated;
revoke all on function public.guard_stock_movement_frozen() from public, anon, authenticated;
revoke all on function public.approve_material_request(uuid) from public, anon;
revoke all on function public.create_material(uuid, text, text, numeric) from public, anon;
revoke all on function public.guard_author() from public, anon, authenticated;

grant execute on function public.approve_material_request(uuid) to authenticated;
grant execute on function public.create_material(uuid, text, text, numeric) to authenticated;

grant execute on function public.app_role() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_site_member(uuid) to authenticated;
grant execute on function public.is_site_chief(uuid) to authenticated;
grant execute on function public.storage_site_id(text) to authenticated;

drop trigger if exists tasks_employee_status_only on public.tasks;
create trigger tasks_employee_status_only
before update on public.tasks
for each row
execute function public.guard_task_update();

drop trigger if exists tasks_assignee_member on public.tasks;
create trigger tasks_assignee_member
before insert or update on public.tasks
for each row
execute function public.guard_task_assignee();

drop trigger if exists material_requests_review_only on public.material_requests;
create trigger material_requests_review_only
before update on public.material_requests
for each row
execute function public.guard_material_request_update();

drop trigger if exists materials_quantity_guard on public.materials;
create trigger materials_quantity_guard
before update on public.materials
for each row
execute function public.guard_material_quantity();

drop trigger if exists stock_movements_apply on public.stock_movements;
create trigger stock_movements_apply
after insert on public.stock_movements
for each row
execute function public.apply_stock_movement();

drop trigger if exists stock_movements_frozen on public.stock_movements;
create trigger stock_movements_frozen
before update or delete on public.stock_movements
for each row
execute function public.guard_stock_movement_frozen();

drop trigger if exists announcements_keep_author on public.announcements;
create trigger announcements_keep_author
before update on public.announcements
for each row
execute function public.guard_author();

drop trigger if exists tasks_keep_author on public.tasks;
create trigger tasks_keep_author
before update on public.tasks
for each row
execute function public.guard_author();

drop trigger if exists daily_reports_keep_author on public.daily_reports;
create trigger daily_reports_keep_author
before update on public.daily_reports
for each row
execute function public.guard_author();

drop trigger if exists stock_movements_keep_author on public.stock_movements;
create trigger stock_movements_keep_author
before update on public.stock_movements
for each row
execute function public.guard_author();

drop trigger if exists finance_entries_keep_author on public.finance_entries;
create trigger finance_entries_keep_author
before update on public.finance_entries
for each row
execute function public.guard_author();

drop trigger if exists material_requests_keep_author on public.material_requests;
create trigger material_requests_keep_author
before update on public.material_requests
for each row
execute function public.guard_author();

drop trigger if exists documents_keep_author on public.documents;
create trigger documents_keep_author
before update on public.documents
for each row
execute function public.guard_author();

drop trigger if exists stock_movements_same_site on public.stock_movements;
create trigger stock_movements_same_site
before insert or update on public.stock_movements
for each row
execute function public.guard_stock_movement_site();

create or replace function public.guard_profile_role()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;
  if tg_op = 'INSERT' and new.role = 'admin' then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;
  if tg_op = 'UPDATE' then
    if old.role = 'admin' and new.role is distinct from 'admin' then
      raise exception 'Bu işlem için yetkiniz yok.'
        using errcode = '42501';
    end if;
    if old.role is distinct from 'admin' and new.role = 'admin' then
      raise exception 'Bu işlem için yetkiniz yok.'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_role on public.profiles;
create trigger profiles_guard_role
before insert or update on public.profiles
for each row
execute function public.guard_profile_role();

revoke all on function public.guard_profile_role() from public, anon, authenticated;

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

drop policy if exists profiles_select on public.profiles;
create policy profiles_select
on public.profiles
for select
to authenticated
using (
  id = auth.uid()
  or public.is_admin()
  or (
    public.app_role() = 'santiye_sefi'
    and exists (
      select 1
      from public.site_members mine
      join public.site_members theirs on theirs.site_id = mine.site_id
      where mine.user_id = auth.uid()
        and theirs.user_id = profiles.id
    )
  )
);

drop policy if exists profiles_insert on public.profiles;
create policy profiles_insert
on public.profiles
for insert
to authenticated
with check (public.is_admin());

drop policy if exists profiles_update on public.profiles;
create policy profiles_update
on public.profiles
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists profiles_delete on public.profiles;
create policy profiles_delete
on public.profiles
for delete
to authenticated
using (public.is_admin());

drop policy if exists sites_select on public.sites;
create policy sites_select
on public.sites
for select
to authenticated
using (public.is_admin() or public.is_site_member(id));

drop policy if exists sites_write on public.sites;
drop policy if exists sites_insert on public.sites;
create policy sites_insert
on public.sites
for insert
to authenticated
with check (public.is_admin());

drop policy if exists sites_update on public.sites;
create policy sites_update
on public.sites
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists sites_delete on public.sites;
create policy sites_delete
on public.sites
for delete
to authenticated
using (public.is_admin());

drop policy if exists site_members_select on public.site_members;
create policy site_members_select
on public.site_members
for select
to authenticated
using (
  public.is_admin()
  or user_id = auth.uid()
  or public.is_site_chief(site_id)
);

drop policy if exists site_members_write on public.site_members;
drop policy if exists site_members_insert on public.site_members;
create policy site_members_insert
on public.site_members
for insert
to authenticated
with check (public.is_admin());

drop policy if exists site_members_update on public.site_members;
create policy site_members_update
on public.site_members
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists site_members_delete on public.site_members;
create policy site_members_delete
on public.site_members
for delete
to authenticated
using (public.is_admin());

drop policy if exists announcements_select on public.announcements;
create policy announcements_select
on public.announcements
for select
to authenticated
using (public.is_admin() or public.is_site_member(site_id));

drop policy if exists announcements_insert on public.announcements;
create policy announcements_insert
on public.announcements
for insert
to authenticated
with check (
  created_by = auth.uid()
  and (public.is_admin() or public.is_site_chief(site_id))
);

drop policy if exists announcements_update on public.announcements;
create policy announcements_update
on public.announcements
for update
to authenticated
using (public.is_admin() or public.is_site_chief(site_id))
with check (public.is_admin() or public.is_site_chief(site_id));

drop policy if exists announcements_delete on public.announcements;
create policy announcements_delete
on public.announcements
for delete
to authenticated
using (public.is_admin() or public.is_site_chief(site_id));

drop policy if exists tasks_select on public.tasks;
create policy tasks_select
on public.tasks
for select
to authenticated
using (
  public.is_admin()
  or public.is_site_chief(site_id)
  or (
    public.is_site_member(site_id)
    and assignee_id = auth.uid()
  )
);

drop policy if exists tasks_insert on public.tasks;
create policy tasks_insert
on public.tasks
for insert
to authenticated
with check (
  created_by = auth.uid()
  and (public.is_admin() or public.is_site_chief(site_id))
);

drop policy if exists tasks_update on public.tasks;
create policy tasks_update
on public.tasks
for update
to authenticated
using (
  public.is_admin()
  or public.is_site_chief(site_id)
  or (
    public.app_role() = 'calisan'
    and assignee_id = auth.uid()
    and public.is_site_member(site_id)
  )
)
with check (
  public.is_admin()
  or public.is_site_chief(site_id)
  or (
    public.app_role() = 'calisan'
    and assignee_id = auth.uid()
    and public.is_site_member(site_id)
  )
);

drop policy if exists tasks_delete on public.tasks;
create policy tasks_delete
on public.tasks
for delete
to authenticated
using (public.is_admin() or public.is_site_chief(site_id));

drop policy if exists daily_reports_select on public.daily_reports;
create policy daily_reports_select
on public.daily_reports
for select
to authenticated
using (
  public.is_admin()
  or public.is_site_member(site_id)
);

create unique index if not exists daily_reports_site_date_key
  on public.daily_reports (site_id, report_date);

drop policy if exists daily_reports_insert on public.daily_reports;
create policy daily_reports_insert
on public.daily_reports
for insert
to authenticated
with check (
  created_by = auth.uid()
  and (public.is_admin() or public.is_site_chief(site_id))
);

drop policy if exists daily_reports_update on public.daily_reports;
create policy daily_reports_update
on public.daily_reports
for update
to authenticated
using (public.is_admin() or public.is_site_chief(site_id))
with check (public.is_admin() or public.is_site_chief(site_id));

drop policy if exists daily_reports_delete on public.daily_reports;
create policy daily_reports_delete
on public.daily_reports
for delete
to authenticated
using (public.is_admin() or public.is_site_chief(site_id));

drop policy if exists materials_select on public.materials;
create policy materials_select
on public.materials
for select
to authenticated
using (public.is_admin() or public.is_site_chief(site_id));

drop policy if exists materials_insert on public.materials;
create policy materials_insert
on public.materials
for insert
to authenticated
with check (
  (public.is_admin() or public.is_site_chief(site_id))
  and quantity = 0
);

drop policy if exists materials_update on public.materials;
create policy materials_update
on public.materials
for update
to authenticated
using (public.is_admin() or public.is_site_chief(site_id))
with check (public.is_admin() or public.is_site_chief(site_id));

drop policy if exists materials_delete on public.materials;
create policy materials_delete
on public.materials
for delete
to authenticated
using (public.is_admin() or public.is_site_chief(site_id));

drop policy if exists material_requests_select on public.material_requests;
create policy material_requests_select
on public.material_requests
for select
to authenticated
using (
  public.is_admin()
  or public.is_site_chief(site_id)
  or (
    public.is_site_member(site_id)
    and requested_by = auth.uid()
  )
);

drop policy if exists material_requests_insert on public.material_requests;
create policy material_requests_insert
on public.material_requests
for insert
to authenticated
with check (
  requested_by = auth.uid()
  and status = 'beklemede'
  and reviewed_by is null
  and (public.is_admin() or public.is_site_member(site_id))
);

drop policy if exists material_requests_update on public.material_requests;
create policy material_requests_update
on public.material_requests
for update
to authenticated
using (public.is_admin() or public.is_site_chief(site_id))
with check (public.is_admin() or public.is_site_chief(site_id));

drop policy if exists material_requests_delete on public.material_requests;
create policy material_requests_delete
on public.material_requests
for delete
to authenticated
using (public.is_admin());

drop policy if exists stock_movements_select on public.stock_movements;
create policy stock_movements_select
on public.stock_movements
for select
to authenticated
using (public.is_admin() or public.is_site_chief(site_id));

drop policy if exists stock_movements_insert on public.stock_movements;
create policy stock_movements_insert
on public.stock_movements
for insert
to authenticated
with check (
  created_by = auth.uid()
  and direction in ('giris', 'cikis')
  and (public.is_admin() or public.is_site_chief(site_id))
);

-- Hareket satırı güncellenmez ve silinmez. Politika yoksa RLS bu iki işlemi reddeder.
drop policy if exists stock_movements_update on public.stock_movements;
drop policy if exists stock_movements_delete on public.stock_movements;

drop policy if exists finance_entries_all on public.finance_entries;
drop policy if exists finance_entries_select on public.finance_entries;
create policy finance_entries_select
on public.finance_entries
for select
to authenticated
using (public.is_admin());

drop policy if exists finance_entries_insert on public.finance_entries;
create policy finance_entries_insert
on public.finance_entries
for insert
to authenticated
with check (
  public.is_admin()
  and created_by = auth.uid()
);

drop policy if exists finance_entries_update on public.finance_entries;
create policy finance_entries_update
on public.finance_entries
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists finance_entries_delete on public.finance_entries;
create policy finance_entries_delete
on public.finance_entries
for delete
to authenticated
using (public.is_admin());

drop policy if exists documents_select on public.documents;
create policy documents_select
on public.documents
for select
to authenticated
using (public.is_admin() or public.is_site_member(site_id));

drop policy if exists documents_insert on public.documents;
create policy documents_insert
on public.documents
for insert
to authenticated
with check (
  uploaded_by = auth.uid()
  and (public.is_admin() or public.is_site_member(site_id))
);

drop policy if exists documents_update on public.documents;
create policy documents_update
on public.documents
for update
to authenticated
using (public.is_admin() or public.is_site_chief(site_id))
with check (public.is_admin() or public.is_site_chief(site_id));

drop policy if exists documents_delete on public.documents;
create policy documents_delete
on public.documents
for delete
to authenticated
using (public.is_admin() or public.is_site_chief(site_id));

drop policy if exists site_files_select on storage.objects;
create policy site_files_select
on storage.objects
for select
to authenticated
using (
  bucket_id = 'site-files'
  and (
    public.is_admin()
    or (
      coalesce(array_length(storage.foldername(name), 1), 0) = 1
      and public.is_site_member(public.storage_site_id(name))
    )
  )
);

drop policy if exists site_files_insert on storage.objects;
create policy site_files_insert
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'site-files'
  and coalesce(array_length(storage.foldername(name), 1), 0) = 1
  and (
    public.is_admin()
    or public.is_site_member(public.storage_site_id(name))
  )
);

drop policy if exists site_files_update on storage.objects;
create policy site_files_update
on storage.objects
for update
to authenticated
using (
  bucket_id = 'site-files'
  and (
    public.is_admin()
    or public.is_site_chief(public.storage_site_id(name))
  )
)
with check (
  bucket_id = 'site-files'
  and coalesce(array_length(storage.foldername(name), 1), 0) = 1
  and (
    public.is_admin()
    or public.is_site_chief(public.storage_site_id(name))
  )
);

drop policy if exists site_files_delete on storage.objects;
create policy site_files_delete
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'site-files'
  and (
    public.is_admin()
    or public.is_site_chief(public.storage_site_id(name))
    or (
      owner_id = (select auth.uid()::text)
      and coalesce(array_length(storage.foldername(name), 1), 0) = 1
      and public.is_site_member(public.storage_site_id(name))
      and not exists (
        select 1
        from public.documents d
        where d.storage_path = name
      )
    )
  )
);

create or replace function public.cleanup_orphan_site_files()
returns integer
language plpgsql
security definer
set search_path = public, storage
as $$
declare
  removed integer;
begin
  if not public.is_admin() then
    raise exception 'Bu işlem için yetkiniz yok.'
      using errcode = '42501';
  end if;

  delete from storage.objects o
  where o.bucket_id = 'site-files'
    and o.created_at < now() - interval '15 minutes'
    and not exists (
      select 1
      from public.documents d
      where d.storage_path = o.name
    );

  get diagnostics removed = row_count;
  return removed;
end;
$$;

revoke all on function public.cleanup_orphan_site_files() from public, anon;
grant execute on function public.cleanup_orphan_site_files() to authenticated;

create or replace function public.handle_invited_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  invited_role text;
  invited_site uuid;
  invited_by uuid;
  full_name text;
begin
  -- Yalnız Auth daveti. Açık kayıt user_metadata ile rol üretemez.
  if new.invited_at is null then
    return new;
  end if;

  invited_role := nullif(btrim(coalesce(new.raw_user_meta_data->>'invited_role', '')), '');
  full_name := btrim(coalesce(new.raw_user_meta_data->>'full_name', ''));

  begin
    invited_by := nullif(new.raw_user_meta_data->>'invited_by', '')::uuid;
  exception when others then
    return new;
  end;

  begin
    invited_site := nullif(new.raw_user_meta_data->>'site_id', '')::uuid;
  exception when others then
    invited_site := null;
  end;

  if invited_by is null
    or invited_role not in ('santiye_sefi', 'calisan')
    or char_length(full_name) < 1
    or char_length(full_name) > 120
    or invited_site is null
  then
    return new;
  end if;

  if not exists (
    select 1
    from public.profiles p
    where p.id = invited_by
      and p.is_active = true
      and (
        (p.role = 'admin' and invited_role in ('santiye_sefi', 'calisan'))
        or (
          p.role = 'santiye_sefi'
          and invited_role = 'calisan'
          and exists (
            select 1
            from public.site_members sm
            where sm.site_id = invited_site
              and sm.user_id = invited_by
          )
        )
      )
  ) then
    return new;
  end if;

  if not exists (select 1 from public.sites s where s.id = invited_site) then
    return new;
  end if;

  if not exists (select 1 from public.profiles p where p.id = new.id) then
    insert into public.profiles (id, full_name, role, is_active)
    values (new.id, full_name, invited_role, true);
  end if;

  insert into public.site_members (site_id, user_id)
  values (invited_site, new.id)
  on conflict (site_id, user_id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_invited_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_invited on auth.users;
create trigger on_auth_user_invited
after insert on auth.users
for each row
execute function public.handle_invited_user();

-- Yalnız id ve ad-soyad. profiles RLS satırın tamamını açmaz.
-- Görünüm sahibi RLS'yi aşar; süzme auth.uid() ve ortak şantiye üyeliğiyledir.
create or replace view public.member_display_names
with (security_invoker = false, security_barrier = true)
as
select p.id, p.full_name
from public.profiles p
where
  p.id = auth.uid()
  or public.is_admin()
  or (
    public.app_role() in ('santiye_sefi', 'calisan')
    and exists (
      select 1
      from public.site_members mine
      join public.site_members theirs on theirs.site_id = mine.site_id
      where mine.user_id = auth.uid()
        and theirs.user_id = p.id
    )
  );

revoke all on table public.member_display_names from anon, public, authenticated;
grant select on table public.member_display_names to authenticated;

revoke all on table
  public.profiles,
  public.sites,
  public.site_members,
  public.announcements,
  public.tasks,
  public.daily_reports,
  public.materials,
  public.material_requests,
  public.stock_movements,
  public.finance_entries,
  public.documents
from anon, public;

grant select, insert, update, delete on table
  public.profiles,
  public.sites,
  public.site_members,
  public.announcements,
  public.tasks,
  public.daily_reports,
  public.materials,
  public.material_requests,
  public.stock_movements,
  public.finance_entries,
  public.documents
to authenticated;

-- İlk admin profili bu politikadan önce, SQL editöründe postgres rolüyle eklenir.
-- anon rolüne tablo ve kova politikası yoktur. Kovadaki public = false oturumsuz indirmeyi kapatır.
-- Deneme sorgusu postgres rolünde tüm satırı gösterir. Üye süzmesini görmek için aynı betikte
-- set local role authenticated ve request.jwt.claim.sub birlikte kullanılır.
