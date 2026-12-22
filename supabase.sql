-- QR Attendance System: run this in Supabase SQL Editor.
-- Existing qa_persons, qa_qr_codes, qa_attendance and qa_logs are preserved.
create table if not exists qa_users(
 id bigint generated always as identity primary key,
 username text unique not null,
 hash text not null,
 role text not null check(role in ('admin','staff')),
 token text,
 active boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists qa_participant_accounts(
 id bigint generated always as identity primary key,
 person_id bigint not null unique references qa_persons(id),
 email text unique not null,
 hash text not null,
 token text,
 active boolean not null default true,
 created_at timestamptz not null default now()
);
alter table qa_persons add column if not exists email text;
alter table qa_persons add column if not exists photo text;
alter table qa_persons add column if not exists active boolean not null default true;
create unique index if not exists qa_persons_email_unique on qa_persons(lower(email)) where email is not null;
create index if not exists qa_attendance_person_date_idx on qa_attendance(person_id,date);
-- Server uses the Supabase secret/service-role key. Never expose it in browser code.
alter table qa_users enable row level security;
alter table qa_participant_accounts enable row level security;
