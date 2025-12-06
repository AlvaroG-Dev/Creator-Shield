alter table profiles
add column if not exists email_alerts boolean default true,
add column if not exists weekly_digest boolean default false,
add column if not exists theme text default 'system';
