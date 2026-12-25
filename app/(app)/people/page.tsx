"use client";
import { Search } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useHome } from "../../../components/shell.tsx";
import { Avatar } from "../../../components/ui.tsx";
import { api, postJson } from "../../../lib/api.ts";
import type { Person, Relation } from "../../../lib/chat.ts";
import { LANGUAGES } from "../../../lib/languages.ts";

type Entry = Person & { relation: Relation };

export default function Page() {
  const { data, load } = useHome();
  const [search, setSearch] = useState("");
  const [everyone, setEveryone] = useState<{ q: string; people: Entry[] } | null>(null);
  const [notice, setNotice] = useState("");

  // Arriving from an invite link, with the sender's ID in the address.
  useEffect(() => setSearch(new URLSearchParams(location.search).get("id") ?? ""), []);

  const list = useCallback(async (q: string, current: () => boolean = () => true) => {
    try {
      const people = await api<Entry[]>(`/api/people?q=${encodeURIComponent(q)}`);
      if (current()) { setEveryone({ q, people }); setNotice(""); }
    } catch (problem) {
      if (current()) setNotice((problem as Error).message);
    }
  }, []);

  useEffect(() => {
    let live = true;
    const wait = setTimeout(() => list(search, () => live), search ? 250 : 0);
    return () => { live = false; clearTimeout(wait); };
  }, [search, list, data?.received.length, data?.chats.length]);

  async function act(person: Person, action: "connect" | "decline") {
    setNotice("");
    try {
      await postJson("/api/people", { username: person.username, action });
      await Promise.all([load(), list(search)]);
    } catch (problem) {
      setNotice((problem as Error).message);
    }
  }

  const row = (p: Person, relation: Relation) => (
    <div key={p.username} className={relation === "received" ? "row ask" : "row"}>
      <Avatar username={p.username} photo={p.photo} />
      <span className="main"><b>{p.name}</b><span>{p.name.toLowerCase() === p.username ? "" : `@${p.username}, `}speaks {LANGUAGES[p.language].name}</span></span>
      {relation === "none" && <button className="button small" onClick={() => act(p, "connect")}>Connect</button>}
      {relation === "sent" && <button className="button small line" onClick={() => act(p, "decline")}>Cancel</button>}
      {relation === "received" && <><button className="button small line" onClick={() => act(p, "decline")}>Decline</button><button className="button small" onClick={() => act(p, "connect")}>Accept</button></>}
      {relation === "connected" && <Link className="button small line" href={`/chats/${p.username}`}>Message</Link>}
    </div>
  );
  // Only show a list that matches what is typed.
  const shown = everyone?.q === search ? everyone.people : null;
  const requests = search ? [] : data?.received ?? [];
  const others = shown?.filter((p) => !requests.some((r) => r.username === p.username)) ?? [];

  return (
    <main className="page">
      <h1>People</h1>
      <form className="search" role="search" onSubmit={(e) => e.preventDefault()}>
        <Search size={20} strokeWidth={1.8} aria-hidden="true" />
        <input type="search" aria-label="Search by name or Tansa ID" placeholder="Search name or Tansa ID" value={search} onChange={(e) => setSearch(e.target.value)} autoCapitalize="none" autoCorrect="off" enterKeyHint="search" />
      </form>
      {notice && <p role="alert" className="error">{notice}</p>}
      {requests.length > 0 && <section><h2>Requests</h2>{requests.map((p) => row(p, "received"))}</section>}
      {others.length > 0 && <section><h2>{search ? "Results" : "On Tansa"}</h2>{others.map((p) => row(p, p.relation))}</section>}
      {shown && search && others.length === 0 && <p className="soft">Nobody found. Check the spelling or send them your Tansa ID.</p>}
    </main>
  );
}
