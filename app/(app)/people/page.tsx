"use client";
import { Search } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useHome } from "../../../components/shell.tsx";
import { Avatar } from "../../../components/ui.tsx";
import { api, postJson } from "../../../lib/api.ts";
import type { Person, Relation } from "../../../lib/chat.ts";
import { LANGUAGES } from "../../../lib/languages.ts";

export default function Page() {
  const { data, load } = useHome();
  const [found, setFound] = useState<(Person & { relation: Relation }) | null>(null);
  const [notice, setNotice] = useState("");

  const find = useCallback(async (id: string) => {
    if (!id) return;
    setFound(null);
    setNotice("");
    try {
      setFound(await api(`/api/people?id=${encodeURIComponent(id)}`));
    } catch (problem) {
      setNotice((problem as Error).message);
    }
  }, []);

  // Arriving from an invite link, with the sender's ID in the address.
  useEffect(() => { find(new URLSearchParams(location.search).get("id") ?? ""); }, [find]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    find(String(new FormData(event.currentTarget).get("id")).trim());
  }

  async function act(person: Person, action: "connect" | "decline") {
    setNotice("");
    try {
      const { relation } = await postJson<{ relation: Relation }>("/api/people", { username: person.username, action });
      setFound((old) => (old?.username === person.username ? { ...old, relation } : old));
      await load();
    } catch (problem) {
      setNotice((problem as Error).message);
    }
  }

  const row = (p: Person, relation: Relation) => (
    <div key={p.username} className={relation === "received" ? "row ask" : "row"}>
      <Avatar username={p.username} language={p.language} photo={p.photo} />
      <span className="main"><b>{p.name}</b><span>@{p.username}, speaks {LANGUAGES[p.language].name}</span></span>
      {relation === "none" && <button className="button small" onClick={() => act(p, "connect")}>Connect</button>}
      {relation === "sent" && <button className="button small line" onClick={() => act(p, "decline")}>Cancel</button>}
      {relation === "received" && <><button className="button small line" onClick={() => act(p, "decline")}>Decline</button><button className="button small" onClick={() => act(p, "connect")}>Accept</button></>}
      {relation === "connected" && <Link className="button small line" href={`/chats/${p.username}`}>Message</Link>}
    </div>
  );
  const rest = (list?: Person[]) => list?.filter((p) => p.username !== found?.username) ?? [];
  const groups = [
    { title: "Requests", people: rest(data?.received), relation: "received" as const },
    { title: "Waiting for reply", people: rest(data?.sent), relation: "sent" as const },
    { title: "Connected", people: rest(data?.chats), relation: "connected" as const },
  ];

  return (
    <main className="page">
      <h1>People</h1>
      <form className="search" role="search" onSubmit={search}>
        <Search size={20} strokeWidth={1.8} aria-hidden="true" />
        <input name="id" type="search" aria-label="Search a Tansa ID" placeholder="Search a Tansa ID" autoCapitalize="none" autoCorrect="off" enterKeyHint="search" />
      </form>
      {notice && <p role="alert" className="error">{notice}</p>}
      {found && row(found, found.relation)}
      {groups.map((g) => g.people.length > 0 && <section key={g.title}><h2>{g.title}</h2>{g.people.map((p) => row(p, g.relation))}</section>)}
    </main>
  );
}
