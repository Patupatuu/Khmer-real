create table public.learning_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  revision bigint not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);

alter table public.learning_progress enable row level security;

create policy "Users can read their own progress"
  on public.learning_progress for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own progress"
  on public.learning_progress for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own progress"
  on public.learning_progress for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.learning_progress from anon, authenticated;
grant select on public.learning_progress to authenticated;
grant insert (user_id, data) on public.learning_progress to authenticated;
grant update (data) on public.learning_progress to authenticated;

create function public.update_learning_progress_revision()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.revision := old.revision + 1;
  new.updated_at := now();
  return new;
end;
$$;

create trigger learning_progress_revision
before update on public.learning_progress
for each row execute function public.update_learning_progress_revision();
