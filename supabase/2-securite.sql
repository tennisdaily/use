-- Réserve la rédaction aux comptes que TU désignes. Ne modifie aucun article.
-- AVANT : dans Supabase > Authentication > Users, copie le "User UID" de chaque rédacteur
-- et colle-le ci-dessous à la place des zéros (un par ligne, séparés par des virgules).
begin;

create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admins enable row level security;  -- aucune règle : invisible depuis le site

insert into public.admins (user_id)
select id from auth.users
where id in (
  '00000000-0000-0000-0000-000000000000'
)
on conflict do nothing;

do $$ begin
  if not exists (select 1 from public.admins) then
    raise exception 'Aucun admin trouvé : vérifie les User UID. Rien n''a été modifié.';
  end if;
end $$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
grant execute on function public.is_admin() to anon, authenticated;

-- On remplace les anciennes règles des tables articles et contacts
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public' and tablename in ('articles','contacts') loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

alter table public.articles enable row level security;
create policy "lecture publique" on public.articles for select to anon, authenticated using (true);
create policy "admin publie" on public.articles for insert to authenticated with check (public.is_admin() and author_id = auth.uid());
create policy "admin modifie ses articles" on public.articles for update to authenticated
  using (public.is_admin() and author_id = auth.uid()) with check (public.is_admin() and author_id = auth.uid());
create policy "admin supprime ses articles" on public.articles for delete to authenticated using (public.is_admin() and author_id = auth.uid());

alter table public.contacts enable row level security;
create policy "envoyer un message" on public.contacts for insert to anon, authenticated with check (true);
create policy "admin lit les messages" on public.contacts for select to authenticated using (public.is_admin());

-- Photos : les règles "restrictive" bloquent les non-admins, même si une ancienne règle est trop large.
-- Les autres espaces de stockage ne sont pas concernés.
drop policy if exists "da admin gere les photos" on storage.objects;
drop policy if exists "da bloque ajout" on storage.objects;
drop policy if exists "da bloque modification" on storage.objects;
drop policy if exists "da bloque suppression" on storage.objects;
create policy "da admin gere les photos" on storage.objects for all to authenticated
  using (bucket_id = 'article-images' and public.is_admin()) with check (bucket_id = 'article-images' and public.is_admin());
create policy "da bloque ajout" on storage.objects as restrictive for insert to anon, authenticated
  with check (bucket_id <> 'article-images' or public.is_admin());
create policy "da bloque modification" on storage.objects as restrictive for update to anon, authenticated
  using (bucket_id <> 'article-images' or public.is_admin()) with check (bucket_id <> 'article-images' or public.is_admin());
create policy "da bloque suppression" on storage.objects as restrictive for delete to anon, authenticated
  using (bucket_id <> 'article-images' or public.is_admin());

commit;
