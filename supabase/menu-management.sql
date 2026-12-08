-- Run once after schema.sql. Existing items and their order are preserved.
begin;
create table public.menu_categories (
  name text primary key check (length(trim(name)) between 1 and 80 and name = trim(name)),
  sort_order integer not null default 0
);
insert into public.menu_categories (name, sort_order)
select category, row_number() over (order by category)::integer
from (select distinct category from public.menu_items) existing_categories;
alter table public.menu_items add column featured boolean not null default true;
alter table public.menu_items add constraint menu_items_category_fkey foreign key (category) references public.menu_categories(name);
alter table public.menu_categories enable row level security;
revoke all on public.menu_categories from anon, authenticated;
grant select on public.menu_categories to anon, authenticated;
grant insert, update, delete on public.menu_categories to authenticated;
create policy categories_public on public.menu_categories for select to anon, authenticated using (true);
create policy categories_admin on public.menu_categories for all to authenticated using (public.is_staff()) with check (public.is_staff());

create function public.reorder_menu_categories(p_names text[]) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'Admin access required'; end if;
  perform pg_advisory_xact_lock(hashtext('menu-category-order'));
  if p_names is null or cardinality(p_names) <> (select count(*) from public.menu_categories)
     or cardinality(p_names) <> (select count(distinct input.category_name) from unnest(p_names) as input(category_name))
     or exists (select 1 from unnest(p_names) as input(category_name) where not exists (select 1 from public.menu_categories c where c.name = input.category_name)) then
    raise exception 'Categories changed; refresh and try again';
  end if;
  update public.menu_categories c set sort_order = positions.position::integer
  from unnest(p_names) with ordinality as positions(name, position)
  where c.name = positions.name;
end $$;
revoke all on function public.reorder_menu_categories(text[]) from public;
grant execute on function public.reorder_menu_categories(text[]) to authenticated;

-- Reorder one complete category in a single transaction.
create function public.reorder_menu_items(p_category text, p_ids bigint[]) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'Admin access required'; end if;
  perform pg_advisory_xact_lock(hashtext('menu-order:' || p_category));
  if p_ids is null or cardinality(p_ids) <> (select count(*) from public.menu_items where category = p_category)
     or cardinality(p_ids) <> (select count(distinct input.item_id) from unnest(p_ids) as input(item_id))
     or exists (select 1 from unnest(p_ids) as input(item_id) where not exists (select 1 from public.menu_items m where m.id = input.item_id and m.category = p_category)) then
    raise exception 'Menu changed; refresh and try again';
  end if;
  update public.menu_items m set sort_order = positions.position::integer
  from unnest(p_ids) with ordinality as positions(id, position)
  where m.id = positions.id and m.category = p_category;
end $$;
revoke all on function public.reorder_menu_items(text, bigint[]) from public;
grant execute on function public.reorder_menu_items(text, bigint[]) to authenticated;
commit;
