"use client";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { postJson } from "../lib/api.ts";
import type { Person, Relation } from "../lib/chat.ts";
import { LANGUAGES, nameLanguages, type Language } from "../lib/languages.ts";
import { usePoll } from "../lib/use-poll.ts";
import { ShareId } from "./share-id.tsx";
import { useHome } from "./shell.tsx";
import { Avatar } from "./ui.tsx";

/** One person's page. Your own share link opens yours. */
export function Profile({ username }: { username: string }) {
  const { data: person, error, load } = usePoll<Person & { mine: Language; theirs: Language; relation: Relation | "me" }>(`/api/people/${encodeURIComponent(username)}`, 8);
  const home = useHome();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function act(action: "connect" | "decline") {
    setNotice("");
    setBusy(true);
    try {
      await postJson("/api/people", { username, action });
      await Promise.all([load(), home.load()]);
    } catch (problem) {
      setNotice((problem as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const back = <Link className="back" href="/people"><ChevronLeft size={22} strokeWidth={1.8} aria-hidden="true" />People</Link>;
  if (!person) return <main className="page">{back}{error && <p role="alert" className="soft">{error}</p>}</main>;

  const theirs = LANGUAGES[person.theirs].name, mine = LANGUAGES[person.mine].name;
  return (
    <main className="page settings">
      {back}
      <section className="profile person-page">
        <Avatar username={person.username} photo={person.photo} size="large" />
        <h1 className="display">{person.name}</h1>
        <p className="soft">@{person.username}</p>
        <p className="speaks"><b lang={person.language}>{LANGUAGES[person.language].letter}</b><span>Speaks {nameLanguages(person.languages)}</span></p>
        {person.relation === "me" ? <>
          <p className="soft">This is how people see you on Tansa.</p>
          <ShareId username={person.username} className="button">Share my profile</ShareId>
          <Link className="button line" href="/settings">Edit in Settings</Link>
        </> : <>
          <p className="soft">{person.theirs === person.mine ? `You both use ${mine}.` : `You use ${mine}. ${person.name} reads and hears it in ${theirs}.`}</p>
          {person.relation === "none" && <button className="button" disabled={busy} onClick={() => act("connect")}>Connect</button>}
          {person.relation === "sent" && <><p>Request sent. You can chat when they accept.</p><button className="button line" disabled={busy} onClick={() => act("decline")}>Cancel request</button></>}
          {person.relation === "received" && <><p>{person.name} wants to connect with you.</p><button className="button" disabled={busy} onClick={() => act("connect")}>Accept</button><button className="button line" disabled={busy} onClick={() => act("decline")}>Decline</button></>}
          {person.relation === "connected" && <Link className="button" href={`/chats/${person.username}`}>Message</Link>}
        </>}
        {notice && <p role="alert" className="error">{notice}</p>}
      </section>
    </main>
  );
}
