"use client";
import Link from "next/link";
import { useHome } from "../../../components/shell.tsx";
import { ShareId } from "../../../components/share-id.tsx";
import { Soon } from "../../../components/soon.tsx";
import { Avatar } from "../../../components/ui.tsx";
import { shortLanguages } from "../../../lib/languages.ts";

function when(at: string) {
  const date = new Date(at);
  return date.toDateString() === new Date().toDateString()
    ? date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString([], { day: "numeric", month: "short" });
}

export default function Page() {
  const { data, error } = useHome();
  return (
    <main className="page">
      <h1>Chats</h1>
      {!data && error && <p role="alert">{error}</p>}
      {data?.chats.length === 0 && (
        <div className="empty">
          <p>Connect with someone by their Tansa ID, then send your first message.</p>
          <Link className="button" href="/people">Find people</Link>
          <ShareId username={data.me} className="button line" />
        </div>
      )}
      {data?.chats.map((p) => (
        <Link key={p.username} className={p.unread ? "row unread" : "row"} href={`/chats/${p.username}`}>
          <Avatar username={p.username} photo={p.photo} />
          <span className="main"><b>{p.name}</b><span>{p.last ?? `Speaks ${shortLanguages(p.languages)}`}</span></span>
          {p.unread ? <i className="pip" role="img" aria-label="Unread" /> : p.at && <time className="soft">{when(p.at)}</time>}
        </Link>
      ))}
      {data && <Soon />}
    </main>
  );
}
