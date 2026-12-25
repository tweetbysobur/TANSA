"use client";
import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Home } from "../lib/chat.ts";
import { Avatar } from "./ui.tsx";

/** Your chats in the side menu, with a search over names and last messages. */
export function ChatHistory({ chats }: { chats: Home["chats"] }) {
  const [search, setSearch] = useState("");
  const q = search.trim().toLowerCase();
  const shown = chats.filter((p) => !q || [p.name, p.username, p.last ?? ""].some((text) => text.toLowerCase().includes(q)));
  return (
    <section className="history" aria-label="Chat history">
      <div className="search">
        <Search size={20} strokeWidth={1.8} aria-hidden="true" />
        <input type="search" aria-label="Search chats" placeholder="Search chats" value={search} onChange={(e) => setSearch(e.target.value)} autoCapitalize="none" autoCorrect="off" enterKeyHint="search" />
      </div>
      <div className="past">
        {shown.map((p) => (
          <Link key={p.username} href={`/chats/${p.username}`}>
            <Avatar username={p.username} photo={p.photo} size="small" />
            <span><b>{p.name}</b><small>{p.last ?? "No messages yet"}</small></span>
            {p.unread && <i className="pip" role="img" aria-label="Unread" />}
          </Link>
        ))}
        {chats.length === 0 && <p className="soft">Your chats will show here. <Link href="/people">Find family</Link></p>}
        {chats.length > 0 && shown.length === 0 && <p className="soft">No chats match.</p>}
      </div>
    </section>
  );
}
