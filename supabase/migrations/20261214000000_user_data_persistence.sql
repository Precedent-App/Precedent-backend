create extension if not exists vector with schema extensions;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  phone text not null default '',
  gender text not null default '',
  academic_level text not null default '',
  school text not null default '',
  country text not null default '',
  is_in_law_school boolean not null default false,
  avatar_url text not null default '',
  is_premium boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists email text not null default '';
alter table public.profiles add column if not exists full_name text not null default '';
alter table public.profiles add column if not exists phone text not null default '';
alter table public.profiles add column if not exists gender text not null default '';
alter table public.profiles add column if not exists academic_level text not null default '';
alter table public.profiles add column if not exists school text not null default '';
alter table public.profiles add column if not exists country text not null default '';
alter table public.profiles add column if not exists is_in_law_school boolean not null default false;
alter table public.profiles add column if not exists avatar_url text not null default '';
alter table public.profiles add column if not exists is_premium boolean not null default false;
alter table public.profiles add column if not exists created_at timestamptz not null default now();
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

create table if not exists public.study_courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  code text,
  color text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.study_exams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  course_id uuid references public.study_courses(id) on delete set null,
  exam_date timestamptz not null,
  status text not null default 'SCHEDULED' check (status in ('SCHEDULED', 'COMPLETED', 'CANCELLED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.study_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  course_id uuid references public.study_courses(id) on delete set null,
  due_date timestamptz,
  status text not null default 'SCHEDULED' check (status in ('SCHEDULED', 'COMPLETED', 'CANCELLED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('deadline', 'summary', 'course_update', 'security')),
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New Conversation',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversation_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  file_url text not null,
  status text not null default 'PENDING',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  chunk_index integer not null,
  content text not null,
  embedding extensions.vector(1536),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (document_id, chunk_index)
);

create table if not exists public.summaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  document_id uuid unique references public.documents(id) on delete cascade,
  title text,
  content text not null default '',
  status text not null default 'PENDING' check (status in ('PENDING', 'COMPLETED', 'FAILED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Add the fields used by this API when these core tables were created manually earlier.
alter table public.documents add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.documents add column if not exists name text not null default '';
alter table public.documents add column if not exists file_url text not null default '';
alter table public.documents add column if not exists status text not null default 'PENDING';
alter table public.documents add column if not exists created_at timestamptz not null default now();
alter table public.documents add column if not exists updated_at timestamptz not null default now();

alter table public.document_chunks add column if not exists id uuid default gen_random_uuid();
alter table public.document_chunks add column if not exists document_id uuid references public.documents(id) on delete cascade;
alter table public.document_chunks add column if not exists chunk_index integer;
alter table public.document_chunks add column if not exists content text not null default '';
alter table public.document_chunks add column if not exists embedding extensions.vector(1536);
alter table public.document_chunks add column if not exists metadata jsonb not null default '{}'::jsonb;
alter table public.document_chunks alter column id set default gen_random_uuid();

alter table public.summaries add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.summaries add column if not exists document_id uuid references public.documents(id) on delete cascade;
alter table public.summaries add column if not exists title text;
alter table public.summaries add column if not exists content text not null default '';
alter table public.summaries add column if not exists status text not null default 'PENDING';
alter table public.summaries add column if not exists created_at timestamptz not null default now();
alter table public.summaries add column if not exists updated_at timestamptz not null default now();
alter table public.summaries alter column id set default gen_random_uuid();

create index if not exists study_courses_user_idx on public.study_courses(user_id);
create index if not exists study_exams_user_date_idx on public.study_exams(user_id, exam_date);
create index if not exists study_tasks_user_created_idx on public.study_tasks(user_id, created_at desc);
create index if not exists notifications_user_created_idx on public.notifications(user_id, created_at desc);
create index if not exists conversations_user_updated_idx on public.conversations(user_id, updated_at desc);
create index if not exists conversation_messages_conversation_created_idx on public.conversation_messages(conversation_id, created_at);
create index if not exists documents_user_created_idx on public.documents(user_id, created_at desc);
create index if not exists document_chunks_document_index_idx on public.document_chunks(document_id, chunk_index);
create unique index if not exists document_chunks_id_unique_idx on public.document_chunks(id);
create index if not exists summaries_user_created_idx on public.summaries(user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.study_courses enable row level security;
alter table public.study_exams enable row level security;
alter table public.study_tasks enable row level security;
alter table public.notifications enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_messages enable row level security;
alter table public.documents enable row level security;
alter table public.document_chunks enable row level security;
alter table public.summaries enable row level security;

create policy "Users manage their own profiles" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users manage their own courses" on public.study_courses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own exams" on public.study_exams for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own tasks" on public.study_tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own notifications" on public.notifications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own conversations" on public.conversations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage messages in their conversations" on public.conversation_messages for all using (exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = auth.uid())) with check (exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = auth.uid()));
create policy "Users manage their own documents" on public.documents for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage chunks in their documents" on public.document_chunks for all using (exists (select 1 from public.documents d where d.id = document_id and d.user_id = auth.uid())) with check (exists (select 1 from public.documents d where d.id = document_id and d.user_id = auth.uid()));
create policy "Users manage their own summaries" on public.summaries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Restrictive policies ensure an older permissive policy cannot widen tenant access.
create policy "Restrict profile tenant access" on public.profiles as restrictive for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Restrict course tenant access" on public.study_courses as restrictive for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Restrict exam tenant access" on public.study_exams as restrictive for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Restrict task tenant access" on public.study_tasks as restrictive for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Restrict notification tenant access" on public.notifications as restrictive for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Restrict conversation tenant access" on public.conversations as restrictive for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Restrict message tenant access" on public.conversation_messages as restrictive for all using (exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = auth.uid())) with check (exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = auth.uid()));
create policy "Restrict document tenant access" on public.documents as restrictive for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Restrict chunk tenant access" on public.document_chunks as restrictive for all using (exists (select 1 from public.documents d where d.id = document_id and d.user_id = auth.uid())) with check (exists (select 1 from public.documents d where d.id = document_id and d.user_id = auth.uid()));
create policy "Restrict summary tenant access" on public.summaries as restrictive for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

revoke insert, update on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (id, full_name, phone, gender, academic_level, school, country, is_in_law_school, avatar_url)
  on public.profiles to authenticated;
grant update (full_name, phone, gender, academic_level, school, country, is_in_law_school, avatar_url)
  on public.profiles to authenticated;
