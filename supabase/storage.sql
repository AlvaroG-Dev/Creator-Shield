-- Enable Storage policies for the 'uploads' bucket
-- Run this in your Supabase SQL Editor

-- 1. Create the bucket if it doesn't exist (usually done via UI, but good to have)
insert into storage.buckets (id, name, public)
values ('uploads', 'uploads', false)
on conflict (id) do nothing;

-- 2. Enable RLS on objects
alter table storage.objects enable row level security;

-- 3. Policy: Allow users to view their own files
create policy "Users can view their own uploads"
on storage.objects for select
to authenticated
using ( bucket_id = 'uploads' and auth.uid()::text = (storage.foldername(name))[1] );

-- 4. Policy: Allow users to upload files to their own folder
create policy "Users can upload files"
on storage.objects for insert
to authenticated
with check ( bucket_id = 'uploads' and auth.uid()::text = (storage.foldername(name))[1] );

-- 5. Policy: Allow users to update their own files
create policy "Users can update their own files"
on storage.objects for update
to authenticated
using ( bucket_id = 'uploads' and auth.uid()::text = (storage.foldername(name))[1] );

-- 6. Policy: Allow users to DELETE their own files (CRITICAL FOR YOUR REQUEST)
create policy "Users can delete their own files"
on storage.objects for delete
to authenticated
using ( bucket_id = 'uploads' and auth.uid()::text = (storage.foldername(name))[1] );
