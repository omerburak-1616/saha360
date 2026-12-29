-- Saha360 teslimat: davet, 20 MB belge, güvenlik düzeltmeleri.
-- Canlıya bu sohbet uygulamadı. Supabase SQL Editor'de postgres rolüyle çalıştırın.
-- Önce schema.sql, rls.sql ve isg.sql uygulanmış olmalıdır.
-- Kullanıcı, şantiye, stok ve test satırı silmez. Tekrar çalıştırmak güvenlidir.

do $$
begin
  if to_regclass('public.documents') is null
    or to_regclass('public.materials') is null
    or to_regclass('public.profiles') is null
    or to_regclass('public.material_requests') is null
    or to_regclass('public.stock_movements') is null
    or to_regclass('public.site_members') is null
    or to_regclass('public.sites') is null
    or to_regclass('public.isg_actions') is null
    or to_regprocedure('public.is_admin()') is null
    or to_regprocedure('public.is_site_chief(uuid)') is null
    or to_regprocedure('public.is_site_member(uuid)') is null
    or to_regprocedure('public.app_role()') is null
    or to_regprocedure('public.storage_site_id(text)') is null
    or to_regprocedure('public.apply_stock_movement()') is null
  then
    raise exception 'Önce schema.sql, rls.sql ve isg.sql uygulanmalıdır.';
  end if;
end
$$;

-- 1) Belge üst sınırı 20 MB (Free planda dosya tavanı 50 MB, toplam depo 1 GB).
-- Kısıt, ihlal eden satır varsa düşürülmez.
do $$
begin
  if exists (
    select 1
    from public.documents
    where size_bytes < 1 or size_bytes > 20971520
  ) then
    raise warning '20 MB dışı belge var; boyut kısıtı güncellenmedi.';
  else
    alter table public.documents
      drop constraint if exists documents_size_limit;
    alter table public.documents
      add constraint documents_size_limit check (size_bytes between 1 and 20971520);
  end if;
end
$$;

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

-- 2) Aynı şantiyede aynı ad+birim mükerrer olmasın.
-- Mükerrer satır varsa indeks atlanır; veri silinmez.
do $$
begin
  if exists (
    select 1
    from public.materials
    group by site_id, lower(btrim(name)), lower(btrim(unit))
    having count(*) > 1
  ) then
    raise warning 'Mükerrer malzeme var; benzersiz indeks oluşturulmadı.';
  else
    execute $idx$
      create unique index if not exists materials_site_name_unit_key
      on public.materials (site_id, lower(btrim(name)), lower(btrim(unit)))
    $idx$;
  end if;
end
$$;

-- 3) Admin uygulamadan admin rolü üretemez / düşüremez.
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

-- 4) Onay/red dışında talep alanı değişmesin (admin dahil).
-- Onay yalnızca approve_material_request ile yapılır.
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

drop trigger if exists material_requests_review_only on public.material_requests;
create trigger material_requests_review_only
before update on public.material_requests
for each row
execute function public.guard_material_request_update();

revoke all on function public.guard_material_request_update() from public, anon, authenticated;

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

revoke all on function public.approve_material_request(uuid) from public, anon;
grant execute on function public.approve_material_request(uuid) to authenticated;

-- 5) Malzeme oluştururken mükerrer ad+birim.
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

revoke all on function public.create_material(uuid, text, text, numeric) from public, anon;
grant execute on function public.create_material(uuid, text, text, numeric) to authenticated;

-- 6) Çalışan yalnızca kendisine atanan düzeltici işi görür.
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

-- 7) Yükleyen, kaydı oluşmayan dosyayı silebilsin (yetim nesne).
-- Kayıtlı belgeyi yalnızca admin veya şef siler. Üye olunmayan şantiye reddedilir.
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

-- 8) Davet edilen Auth kullanıcısı için profil ve şantiye üyeliği.
-- Var olan profilin rolü değişmez. Üyelik yoksa eklenir.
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
