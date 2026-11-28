-- Keep self-registration limited to student profiles. User metadata is untrusted;
-- only a short display name is copied and the database default always assigns role.
create or replace function public.create_student_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text;
begin
  v_display_name := nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'display_name'), '');
  if v_display_name is not null and pg_catalog.char_length(v_display_name) > 120 then
    v_display_name := null;
  end if;

  insert into public.users (id, display_name)
  values (new.id, v_display_name)
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.create_student_profile() from public, anon, authenticated;

comment on function public.create_student_profile() is
  'Creates a student profile for each Auth user. Client metadata cannot set application roles.';
