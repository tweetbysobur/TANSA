create table if not exists connection (
  a text not null references "user"(id) on delete cascade,
  b text not null references "user"(id) on delete cascade,
  requested_by text not null,
  accepted boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (a, b),
  check (a < b)
);
create index if not exists connection_b on connection (b);

create table if not exists message (
  id bigint generated always as identity primary key,
  a text not null,
  b text not null,
  sender text not null references "user"(id) on delete cascade,
  voice boolean not null,
  original text not null,
  english text,
  language text not null,
  gender text not null,
  to_language text not null,
  translated text,
  status text not null default 'working' check (status in ('working', 'ready', 'failed')),
  worked_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  foreign key (a, b) references connection (a, b) on delete cascade
);
create index if not exists message_chat on message (a, b, id);
create index if not exists message_sender on message (sender, created_at);

create table if not exists audio (
  message_id bigint not null references message(id) on delete cascade,
  side text not null check (side in ('original', 'translated')),
  mime text not null,
  data bytea not null,
  primary key (message_id, side)
);

create table if not exists read_mark (
  reader text not null references "user"(id) on delete cascade,
  peer text not null references "user"(id) on delete cascade,
  last_id bigint not null,
  primary key (reader, peer)
);

create table if not exists avatar (
  user_id text primary key references "user"(id) on delete cascade,
  data bytea not null,
  updated_at timestamptz not null default now()
);

create table if not exists email_check (
  user_id text primary key references "user"(id) on delete cascade,
  email text not null,
  token_hash text,
  expires_at timestamptz not null,
  verified_at timestamptz,
  sent_at timestamptz not null default now(),
  sends int not null default 1
);

-- One-time cleanups. Each name runs once, however many times we deploy.
create table if not exists cleanup (name text primary key, ran_at timestamptz not null default now());

-- Remove emails saved before verification existed. Google's verified address and anyone who has asked for a link are kept.
with first as (insert into cleanup (name) values ('clear-unverified-emails') on conflict do nothing returning 1)
update "user" u set "contactEmail" = null
where exists (select 1 from first)
  and u."contactEmail" is not null
  and not (u."emailVerified" and lower(u.email) = lower(u."contactEmail"))
  and not exists (select 1 from email_check c where c.user_id = u.id);

-- Languages a person speaks besides their main one, which is on "user".
create table if not exists speaks (
  user_id text primary key references "user"(id) on delete cascade,
  languages text[] not null
);

-- The language a person picked for one chat. Without a row, the chat uses their main language.
create table if not exists chat_language (
  person text not null references "user"(id) on delete cascade,
  peer text not null references "user"(id) on delete cascade,
  language text not null,
  primary key (person, peer)
);
