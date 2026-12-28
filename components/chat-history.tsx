"use client";
import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../lib/api.ts";
import type { Found, Home } from "../lib/chat.ts";
import { Avatar } from "./ui.tsx";

/** The words around the match, with the match in bold. */
function Snippet({ text, q }: { text: string; q: string }) {
  const at = text.toLowerCase().indexOf(q);
  if (at < 0) return <>{text}</>;
  const from = at > 24 ? text.indexOf(" ", at - 20) + 1 : 0;
  const start = from > 0 && from <= at ? from : 0;
  return <>{start > 0 && "… "}{text.slice(start, at)}<mark>{text.slice(at, at + q.length)}</mark>{text.slice(at + q.length)}</>;
}

/** Your chats in the side menu. Search covers people and every message you have sent or received. */
export function ChatHistory({ chats }: { chats: Home["chats"] }) {
  const [search, setSearch] = useState("");
  const [found, setFound] = useState<{ q: string; messages: Found[]; failed?: boolean } | null>(null);
  const q = search.trim().toLowerCase();
  const deep = q.length > 1;

  useEffect(() => {
    if (!deep) return;
    let live = true;
    const wait = setTimeout(() => {
      api<Found[]>(`/api/search?q=${encodeURIComponent(q)}`)
        .then((messages) => live && setFound({ q, messages }))
        .catch(() => live && setFound({ q, messages: [], failed: true }));
    }, 250);
    return () => { live = false; clearTimeout(wait); };
  }, [q, deep]);

  const people = chats.filter((p) => !q || [p.name, p.username].some((text) => text.toLowerCase().includes(q)));
  const result = deep && found?.q === q ? found : null;
  const messages = result?.messages ?? [];
  return (
    <section className="history" aria-label="Chat history">
      <div className="search">
        <Search size={20} strokeWidth={1.8} aria-hidden="true" />
        <input type="search" aria-label="Search chats and messages" placeholder="Search chats" value={search} onChange={(e) => setSearch(e.target.value)} autoCapitalize="none" autoCorrect="off" enterKeyHint="search" />
      </div>
      <div className="past">
        {people.map((p) => (
          <Link key={p.username} href={`/chats/${p.username}`}>
            <Avatar username={p.username} photo={p.photo} size="small" />
            <span><b>{p.name}</b><small>{p.last ?? "No messages yet"}</small></span>
            {p.unread && <i className="pip" role="img" aria-label="Unread" />}
          </Link>
        ))}
        {messages.length > 0 && <h2>Messages</h2>}
        {messages.map((m) => (
          <Link key={m.id} href={`/chats/${m.username}?m=${m.id}`}>
            <Avatar username={m.username} photo={m.photo} size="small" />
            <span>
              <b>{m.name}<time dateTime={m.at}>{new Date(m.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</time></b>
              <small>{m.mine && "You: "}<Snippet text={m.text} q={q} /></small>
            </span>
          </Link>
        ))}
        {chats.length === 0 && <p className="soft">Your chats will show here. <Link href="/people">Find people</Link></p>}
        {result?.failed && <p className="soft">Could not search messages. Try again.</p>}
        {chats.length > 0 && q && people.length === 0 && messages.length === 0 && !result?.failed && (result || !deep) && <p className="soft">{deep ? "No chats or messages match." : "No chats match."}</p>}
      </div>
    </section>
  );
}
