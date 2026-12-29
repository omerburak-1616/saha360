-- Saha360 kayıt yönetimi.
-- Canlı veritabanında bu sohbette çalıştırılmaz.
-- schema.sql, rls.sql ve isg.sql sonrasında SQL editöründe uygulanır.
-- Stok hareket satırı güncellenmez ve silinmez. Düzeltme yeni harekettır.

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
