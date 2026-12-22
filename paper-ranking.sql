-- Run once after blink.sql. Scores are voluntary browser snapshots.
begin;
create table if not exists public.blink_paper_scores (
 owner uuid primary key references public.blink_profiles(id) on delete cascade,
 equity numeric(16,2) not null check(equity between 0 and 99999999999999.99),
 updated_at timestamptz not null default now()
);
alter table public.blink_paper_scores enable row level security;
revoke all on public.blink_paper_scores from public,anon,authenticated;
grant select,insert(owner,equity),update(owner,equity),delete on public.blink_paper_scores to authenticated;
drop policy if exists paper_read on public.blink_paper_scores;
drop policy if exists paper_write on public.blink_paper_scores;
create policy paper_read on public.blink_paper_scores for select to authenticated using(true);
create policy paper_write on public.blink_paper_scores for all to authenticated using(owner=auth.uid()) with check(owner=auth.uid());
create or replace function public.blink_score_time() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=now(); return new; end;
$$;
drop trigger if exists score_time on public.blink_paper_scores;
create trigger score_time before insert or update on public.blink_paper_scores for each row execute function public.blink_score_time();
commit;
