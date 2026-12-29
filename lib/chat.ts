import { PHOTO_VERSION } from "./avatar.ts";
import { query } from "./db.ts";
import { Fail } from "./http.ts";
import type { Gender, Language } from "./languages.ts";
import { speech } from "./sarvam.ts";
import type { Me } from "./session.ts";
import { translateFor } from "./translate.ts";

export interface Person { username: string; name: string; language: Language; languages: Language[]; photo: number | null }
export interface Peer extends Person { id: string }
export interface Message {
  id: number; mine: boolean; voice: boolean; at: string;
  original: string; translated: string | null; language: Language; toLanguage: Language;
  status: "working" | "ready" | "failed";
}
export type Relation = "none" | "sent" | "received" | "connected";

const pair = (x: string, y: string) => (x < y ? [x, y] : [y, x]);
// Everything they speak, main language first.
const SPEAKS = `array[u.language] || array_remove(coalesce((select sp.languages from speaks sp where sp.user_id = u.id), '{}'), u.language) as languages`;
const DAILY_LIMIT = 100; // protects Sarvam credits
const STATUS = `case when m.status = 'working' and m.worked_at < now() - interval '90 seconds' then 'failed' else m.status end`;

export async function findPerson(username: string): Promise<Peer | null> {
  const rows = await query<Peer>(
    `select u.id, u.username, u.name, u.language, ${SPEAKS}, ${PHOTO_VERSION("av")} as photo
     from "user" u left join avatar av on av.user_id = u.id
     where u.username = $1 and u.language is not null and u.gender is not null`,
    [username.trim().replace(/^@/, "").toLowerCase()],
  );
  return rows[0] ?? null;
}

export async function relation(me: Me, peer: Peer): Promise<Relation> {
  const [row] = await query<{ requested_by: string; accepted: boolean }>(
    "select requested_by, accepted from connection where a = $1 and b = $2", pair(me.id, peer.id),
  );
  if (!row) return "none";
  return row.accepted ? "connected" : row.requested_by === me.id ? "sent" : "received";
}

export async function connect(me: Me, peer: Peer) {
  if (peer.id === me.id) throw new Fail(400, "That is your own Tansa ID.");
  // A request to someone who already asked you counts as accepting.
  await query(
    `insert into connection (a, b, requested_by) values ($1, $2, $3)
     on conflict (a, b) do update set accepted = connection.accepted or connection.requested_by <> $3`,
    [...pair(me.id, peer.id), me.id],
  );
}

export async function decline(me: Me, peer: Peer) {
  await query("delete from connection where a = $1 and b = $2 and not accepted", pair(me.id, peer.id));
}

export async function home(me: Me) {
  const people = await query<Person & { accepted: boolean; incoming: boolean; last: string | null; voice: boolean | null; at: string | null; unread: boolean }>(
    `select u.username, u.name, u.language, ${SPEAKS}, ${PHOTO_VERSION("av")} as photo, c.accepted, c.requested_by <> $1 as incoming,
       case when m.sender = $1 then m.original else coalesce(m.translated, m.original) end as last,
       m.voice, m.created_at as at,
       coalesce(m.sender <> $1 and m.id > coalesce(r.last_id, 0), false) as unread
     from connection c
     join "user" u on u.id = case when c.a = $1 then c.b else c.a end
     left join lateral (select * from message where a = c.a and b = c.b order by id desc limit 1) m on true
     left join read_mark r on r.reader = $1 and r.peer = u.id
     left join avatar av on av.user_id = u.id
     where (c.a = $1 or c.b = $1) and u.username is not null and u.language is not null
     order by coalesce(m.created_at, c.created_at) desc`,
    [me.id],
  );
  return {
    chats: people.filter((p) => p.accepted),
    received: people.filter((p) => !p.accepted && p.incoming),
    sent: people.filter((p) => !p.accepted && !p.incoming),
  };
}
export type Home = Awaited<ReturnType<typeof home>>;

/** Everyone with an account, newest first, narrowed by ID or name. */
export async function directory(me: Me, search: string) {
  return query<Person & { relation: Relation }>(
    `select u.username, u.name, u.language, ${SPEAKS}, ${PHOTO_VERSION("av")} as photo,
       case when c.a is null then 'none' when c.accepted then 'connected' when c.requested_by = $1 then 'sent' else 'received' end as relation
     from "user" u
     left join connection c on c.a in ($1, u.id) and c.b in ($1, u.id)
     left join avatar av on av.user_id = u.id
     where u.id <> $1 and u.username is not null and u.language is not null and u.gender is not null
       and (strpos(u.username, $2) > 0 or strpos(lower(u.name), $2) > 0)
     order by u.username = $2 desc, u."createdAt" desc limit 100`,
    [me.id, search.trim().replace(/^@/, "").toLowerCase()],
  );
}

/** Both people in a chat. Each one's `language` is the one they use in this chat. */
export async function openChat(me: Me, username: string): Promise<{ me: Me; peer: Peer }> {
  const peer = await findPerson(username);
  if (!peer || (await relation(me, peer)) !== "connected") throw new Fail(404, "You are not connected to this person.");
  const { mine, theirs } = await chatLanguages(me, peer);
  return { me: { ...me, language: mine }, peer: { ...peer, language: theirs } };
}

export async function chatLanguages(me: Me, peer: Peer): Promise<{ mine: Language; theirs: Language }> {
  const rows = await query<{ person: string; language: Language }>(
    "select person, language from chat_language where (person = $1 and peer = $2) or (person = $2 and peer = $1)", [me.id, peer.id],
  );
  const picked = (id: string) => rows.find((r) => r.person === id)?.language;
  return { mine: picked(me.id) ?? me.language, theirs: picked(peer.id) ?? peer.language };
}

export async function pickLanguage(me: Me, peer: Peer, language: Language) {
  await query(
    `insert into chat_language (person, peer, language) values ($1, $2, $3)
     on conflict (person, peer) do update set language = excluded.language`,
    [me.id, peer.id, language],
  );
}

export async function myLanguages(me: Me): Promise<Language[]> {
  const [row] = await query<{ languages: Language[] }>(`select ${SPEAKS} from "user" u where u.id = $1`, [me.id]);
  return row.languages;
}

export async function saveLanguages(me: Me, [main, ...others]: Language[]) {
  await query(
    `with u as (update "user" set language = $2 where id = $1)
     insert into speaks (user_id, languages) values ($1, $3)
     on conflict (user_id) do update set languages = excluded.languages`,
    [me.id, main, others],
  );
}

// The original has a voice when it was recorded, or when we wrote and spoke it.
const SPOKEN = "exists (select 1 from audio s where s.message_id = m.id and s.side = 'original')";

export async function messages(me: Me, peer: Peer): Promise<Message[]> {
  const rows = await query<Message>(
    `select m.id, m.sender = $3 as mine, ${SPOKEN} as voice, m.created_at as at, m.original, m.translated,
       m.language, m.to_language as "toLanguage", ${STATUS} as status
     from message m where m.a = $1 and m.b = $2 order by m.id desc limit 100`,
    [...pair(me.id, peer.id), me.id],
  );
  const lastId = rows.find((m) => !m.mine)?.id;
  if (lastId) {
    await query(
      `insert into read_mark (reader, peer, last_id) values ($1, $2, $3)
       on conflict (reader, peer) do update set last_id = excluded.last_id where read_mark.last_id < excluded.last_id`,
      [me.id, peer.id, lastId],
    );
  }
  return rows.reverse();
}

/** Messages before one you already have: the previous 100, or everything back to `from` when a search result is further away. */
export async function earlier(me: Me, peer: Peer, before: number, from: number | null) {
  const limit = from ? 2000 : 100;
  const rows = await query<Message>(
    `select m.id, m.sender = $3 as mine, ${SPOKEN} as voice, m.created_at as at, m.original, m.translated,
       m.language, m.to_language as "toLanguage", ${STATUS} as status
     from message m where m.a = $1 and m.b = $2 and m.id < $4 and m.id >= $5 order by m.id desc limit $6`,
    [...pair(me.id, peer.id), me.id, before, from ?? 0, limit],
  );
  const first = rows.at(-1)?.id;
  if (!first) return { messages: rows, more: false };
  const [{ more }] = await query<{ more: boolean }>("select exists (select 1 from message where a = $1 and b = $2 and id < $3) as more", [...pair(me.id, peer.id), first]);
  return { messages: rows.reverse(), more };
}

export interface Found { id: number; username: string; name: string; photo: number | null; mine: boolean; at: string; text: string }

/** Finds words in the original or the translation, in chats this person belongs to. Newest first. */
export async function searchMessages(me: Me, search: string): Promise<Found[]> {
  const q = search.trim().toLowerCase().slice(0, 100);
  if (q.length < 2) return [];
  return query<Found>(
    `select m.id, u.username, u.name, ${PHOTO_VERSION("av")} as photo, m.sender = $1 as mine, m.created_at as at,
       case when strpos(lower(m.original), $2) > 0 then m.original else m.translated end as text
     from connection c
     join message m on m.a = c.a and m.b = c.b
     join "user" u on u.id = case when c.a = $1 then c.b else c.a end
     left join avatar av on av.user_id = u.id
     where (c.a = $1 or c.b = $1) and c.accepted and u.username is not null
       and (strpos(lower(m.original), $2) > 0 or strpos(lower(coalesce(m.translated, '')), $2) > 0)
     order by m.id desc limit 30`,
    [me.id, q],
  );
}

export async function checkLimit(me: Me) {
  const [{ count }] = await query<{ count: number }>(
    "select count(*) from message where sender = $1 and created_at > now() - interval '1 day'", [me.id],
  );
  if (count >= DAILY_LIMIT) throw new Fail(429, "You have reached today's message limit.");
}

export async function addMessage(
  me: Me, peer: Peer, content: { original: string; english: string | null }, audio?: { mime: string; data: Buffer },
): Promise<number> {
  const [{ id }] = await query<{ id: number }>(
    `with m as (
       insert into message (a, b, sender, voice, original, english, language, gender, to_language)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9) returning id
     ), s as (
       insert into audio (message_id, side, mime, data) select id, 'original', $10, $11 from m where $11::bytea is not null
     ) select id from m`,
    [...pair(me.id, peer.id), me.id, Boolean(audio), content.original, content.english, me.language, me.gender, peer.language,
      audio?.mime ?? null, audio?.data ?? null],
  );
  return id;
}

/** Translate a message and give it a voice. Runs after the sender's request has returned. */
export async function prepare(id: number, say = false) {
  try {
    const [note] = await query<{ original: string; english: string | null; language: Language; gender: Gender; to_language: Language; voice: boolean }>(
      "select original, english, language, gender, to_language, voice from message where id = $1", [id],
    );
    // The sender's own side. The message still goes out if this fails.
    const own = say && speech.speak(note.original, note.language, note.gender)
      .then((data) => query(`insert into audio (message_id, side, mime, data) values ($1, 'original', 'audio/mpeg', $2) on conflict do nothing`, [id, data]))
      .catch((error) => console.error("own voice failed", id, error.message));
    const text = await translateFor(speech, note, note.to_language);
    // Same language and already spoken: the original recording is the voice.
    const voice = note.voice && note.language === note.to_language ? null : await speech.speak(text, note.to_language, note.gender);
    if (voice) {
      await query(
        `insert into audio (message_id, side, mime, data) values ($1, 'translated', 'audio/mpeg', $2) on conflict do nothing`, [id, voice],
      );
    }
    await own;
    await query("update message set translated = $2, status = 'ready' where id = $1", [id, text]);
  } catch (error) {
    console.error("prepare failed", id, error instanceof Error ? error.message : error);
    await query("update message set status = 'failed' where id = $1", [id]);
  }
}

/** Claims a failed message so only one retry runs. */
export async function claimRetry(me: Me, id: number) {
  const rows = await query(
    `update message m set status = 'working', worked_at = now()
     where m.id = $1 and (m.a = $2 or m.b = $2) and ${STATUS} = 'failed' returning m.id`,
    [id, me.id],
  );
  return rows.length > 0;
}

export async function loadAudio(me: Me, id: number, side: "original" | "translated") {
  const rows = await query<{ mime: string; data: Buffer }>(
    `select s.mime, s.data from audio s join message m on m.id = s.message_id
     where m.id = $1 and (m.a = $2 or m.b = $2) and (s.side = $3 or s.side = 'original')
     order by s.side = $3 desc limit 1`,
    [id, me.id, side],
  );
  return rows[0] ?? null;
}
