-- Optional book descriptions and private cover-image storage.
-- Cover files are normalized by the server to WebP before upload. This migration
-- is additive and intentionally does not alter existing book or transaction rows.

alter table public.books
  add column description text,
  add column cover_image_path text;

alter table public.books
  add constraint books_description_length_check
    check (description is null or char_length(btrim(description)) between 1 and 4000),
  add constraint books_cover_image_path_check
    check (
      cover_image_path is null
      or cover_image_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$'
    );

-- Keep the existing explicit Data API grants authoritative after adding columns.
grant insert, update, delete on table public.books to authenticated;

-- Private bucket: application code issues short-lived signed URLs only after it
-- has checked the user's role and the book's active/catalog visibility.
-- The local PGlite test harness does not emulate Supabase Storage; the guarded
-- block keeps isolated database tests runnable while hosted Supabase applies the
-- bucket and policy definitions normally.
do $storage_setup$
begin
  if to_regclass('storage.buckets') is null or to_regclass('storage.objects') is null then
    raise notice 'Supabase Storage schema is unavailable; book-covers setup is deferred to hosted Supabase.';
    return;
  end if;

  execute $sql$
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values (
      'book-covers',
      'book-covers',
      false,
      2097152,
      array['image/jpeg', 'image/png', 'image/webp']::text[]
    )
    on conflict (id) do update
    set public = false,
        file_size_limit = 2097152,
        allowed_mime_types = excluded.allowed_mime_types;

    create policy book_covers_staff_select
      on storage.objects
      for select to authenticated
      using (
        bucket_id = 'book-covers'
        and (
          public.has_any_role(array['librarian', 'administrator']::text[])
          or exists (
            select 1
            from public.books as b
            where b.id::text = split_part(storage.objects.name, '/', 1)
              and b.is_active
              and b.cover_image_path = storage.objects.name
          )
        )
      );
  $sql$;
end;
$storage_setup$;

-- There are intentionally no authenticated INSERT/UPDATE/DELETE policies.
-- Cover mutations use the server-only Supabase Secret key only after the
-- application has checked the staff role and validated/normalized the image.

comment on column public.books.description is
  'Optional descriptive text for the catalog; content is maintained by authorized staff.';
comment on column public.books.cover_image_path is
  'Private Storage object path. Never store signed URLs in the database.';
