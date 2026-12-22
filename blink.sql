begin;
create table public.blink_profiles (
 id uuid primary key references auth.users on delete cascade,
 username text unique not null check(username ~ '^[a-z0-9_]{3,24}$'),
 bio text not null default '' check(length(bio)<=160),
 created_at timestamptz not null default now()
);
create table public.blink_watchlist (
 owner uuid not null references public.blink_profiles on delete cascade,
 token text not null check(length(token) between 1 and 100),
 primary key(owner,token)
);
create table public.blink_follows (
 owner uuid not null references public.blink_profiles on delete cascade,
 target uuid not null references public.blink_profiles on delete cascade,
 primary key(owner,target), check(owner<>target)
);
create index blink_followers_idx on public.blink_follows(target);
create table public.blink_posts (
 id uuid primary key default gen_random_uuid(),
 owner uuid not null references public.blink_profiles on delete cascade,
 body text not null check(length(trim(body)) between 1 and 1500),
 created_at timestamptz not null default now()
);
create index blink_feed_idx on public.blink_posts(created_at desc);
create table public.blink_likes (
 owner uuid not null references public.blink_profiles on delete cascade,
 post_id uuid not null references public.blink_posts on delete cascade,
 primary key(owner,post_id)
);
create index blink_liked_idx on public.blink_likes(post_id);
alter table public.blink_profiles enable row level security;
revoke all on public.blink_profiles from public,anon,authenticated;
grant select,insert(id,username,bio),update(username,bio) on public.blink_profiles to authenticated;
create policy profiles_read on public.blink_profiles for select to authenticated using(true);
create policy profiles_create on public.blink_profiles for insert to authenticated with check(id=(select auth.uid()));
create policy profiles_change on public.blink_profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
alter table public.blink_watchlist enable row level security;
revoke all on public.blink_watchlist from public,anon,authenticated;
grant select,insert(owner,token),delete on public.blink_watchlist to authenticated;
create policy watchlist_read on public.blink_watchlist for select to authenticated using(owner=(select auth.uid()));
create policy watchlist_add on public.blink_watchlist for insert to authenticated with check(owner=(select auth.uid()));
create policy watchlist_remove on public.blink_watchlist for delete to authenticated using(owner=(select auth.uid()));
alter table public.blink_posts enable row level security;
revoke all on public.blink_posts from public,anon,authenticated;
grant select,insert(owner,body),delete on public.blink_posts to authenticated;
create policy posts_read on public.blink_posts for select to authenticated using(true);
create policy posts_add on public.blink_posts for insert to authenticated with check(owner=(select auth.uid()));
create policy posts_remove on public.blink_posts for delete to authenticated using(owner=(select auth.uid()));
alter table public.blink_likes enable row level security;
revoke all on public.blink_likes from public,anon,authenticated;
grant select,insert(owner,post_id),delete on public.blink_likes to authenticated;
create policy likes_read on public.blink_likes for select to authenticated using(true);
create policy likes_add on public.blink_likes for insert to authenticated with check(owner=(select auth.uid()));
create policy likes_remove on public.blink_likes for delete to authenticated using(owner=(select auth.uid()));
alter table public.blink_follows enable row level security;
revoke all on public.blink_follows from public,anon,authenticated;
grant select,insert(owner,target),delete on public.blink_follows to authenticated;
create policy follows_read on public.blink_follows for select to authenticated using(true);
create policy follows_add on public.blink_follows for insert to authenticated with check(owner=(select auth.uid()));
create policy follows_remove on public.blink_follows for delete to authenticated using(owner=(select auth.uid()));
alter table public.blink_profiles add column photo text check (length(photo)<=55000 and photo ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$');
grant update(photo) on public.blink_profiles to authenticated;
create table public.blink_comments (
 id uuid primary key default gen_random_uuid(),
 owner uuid not null references public.blink_profiles on delete cascade,
 post_id uuid not null references public.blink_posts on delete cascade,
 body text not null check(length(trim(body)) between 1 and 500),
 created_at timestamptz not null default now()
);
create index blink_comments_post on public.blink_comments(post_id);
alter table public.blink_comments enable row level security;
revoke all on public.blink_comments from public,anon,authenticated;
grant select,insert(owner,post_id,body),delete on public.blink_comments to authenticated;
create policy comments_read on public.blink_comments for select to authenticated using(true);
create policy comments_add on public.blink_comments for insert to authenticated with check(owner=(select auth.uid()));
create policy comments_remove on public.blink_comments for delete to authenticated using(owner=(select auth.uid()));
notify pgrst,'reload schema';
commit;
