-- Allow trusted staff to correct accession/copy codes while preserving
-- unique-code enforcement. Copy status remains writable only through RPCs.
create policy book_copies_staff_update_code on public.book_copies
  for update to authenticated
  using (public.has_any_role(array['librarian', 'administrator']::text[]))
  with check (public.has_any_role(array['librarian', 'administrator']::text[]));

grant update (copy_code) on table public.book_copies to authenticated;
