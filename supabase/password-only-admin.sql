-- Apply to an existing project after disabling public signups in Supabase Auth.
-- Every existing and future authenticated user can administer the application.
create or replace function public.is_staff() returns boolean language sql stable security definer set search_path = '' as $$
 select auth.uid() is not null
$$;
