"use client";
import { ArrowUp, ChevronDown, ChevronLeft, Mic, Pause, Play, Plus, X } from "lucide-react";
import Link from "next/link";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { api, postJson } from "../lib/api.ts";
import type { Message, Person } from "../lib/chat.ts";
import { GREETINGS, type Greeting } from "../lib/greetings.ts";
import { LANGUAGES, type Language } from "../lib/languages.ts";
import { usePoll } from "../lib/use-poll.ts";
import { useHome } from "./shell.tsx";
import { Avatar } from "./ui.tsx";
import { Recorder, useRecorder } from "./recorder.tsx";

type Chat = { peer: Person; language: Language; messages: Message[] };
type Side = "original" | "translated";

const HOUR = 60 * 60 * 1000;

/** "Thu, 17 Sep at 07:01", with the day in bold, as Messages writes it. */
function Stamp({ at }: { at: string }) {
  const date = new Date(at);
  const today = date.toDateString() === new Date().toDateString();
  return (
    <p className="stamp">
      <b>{today ? "Today" : date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</b> at{" "}
      {date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
    </p>
  );
}

const option = (code: Language) => <option key={code} value={code}>{LANGUAGES[code].name}</option>;

const Dots = ({ label }: { label: string }) => (
  <span className="dots" role="status" aria-label={label}><i /><i /><i /></span>
);

export function ChatView({ username, language: main, target }: { username: string; language: Language; target: number | null }) {
  const url = `/api/chat/${encodeURIComponent(username)}`;
  const { data, setData, error } = usePoll<Chat>(url, 3);
  const [picked, setPicked] = useState<Language | null>(null);
  const language = picked ?? data?.language ?? main;
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);
  const [menu, setMenu] = useState(false);
  const [playing, setPlaying] = useState("");
  const home = useHome();
  const player = useRef<HTMLAudioElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  // Messages already there when the chat opens stay still. Later ones pop in.
  const seen = useRef<Set<number> | null>(null);
  if (data && !seen.current) seen.current = new Set(data.messages.map((m) => m.id));
  const waited = useRef(new Set<number>());

  // The server sends the latest 100. Anything loaded before that stays here.
  const all = useRef(new Map<number, Message>());
  for (const m of data?.messages ?? []) all.current.set(m.id, m);
  const list = [...all.current.values()].sort((x, y) => x.id - y.id);
  const [more, setMore] = useState<boolean | null>(null);
  const [fetching, setFetching] = useState(false);
  const hold = useRef<{ id: number; top: number } | null>(null); // keeps your place when older messages arrive above

  async function older(from?: number) {
    const first = list[0];
    if (!first || fetching) return;
    setFetching(true);
    setNotice("");
    try {
      const page = await api<{ messages: Message[]; more: boolean }>(`${url}?before=${first.id}${from ? `&from=${from}` : ""}`);
      for (const m of page.messages) { all.current.set(m.id, m); seen.current?.add(m.id); }
      if (!from) hold.current = { id: first.id, top: document.getElementById(`m${first.id}`)?.getBoundingClientRect().top ?? 0 };
      setMore(page.more);
    } catch (problem) {
      setNotice((problem as Error).message);
    } finally {
      setFetching(false);
    }
  }
  useLayoutEffect(() => {
    if (!hold.current) return;
    const { id, top } = hold.current;
    hold.current = null;
    const now = document.getElementById(`m${id}`)?.getBoundingClientRect().top ?? top;
    window.scrollBy({ top: now - top, behavior: "instant" });
  });

  // Regular checks cover the latest 100 only, so an older message is watched here until it is done.
  async function retry(id: number) {
    try {
      await api(`/api/messages/${id}/retry`, { method: "POST" });
      if (data?.messages.some((m) => m.id === id)) return;
      for (let i = 0; i < 20; i++) {
        const { messages: [m] } = await api<{ messages: Message[] }>(`${url}?before=${id + 1}&from=${id}`);
        if (!m) return;
        all.current.set(id, m);
        setData((now) => now && { ...now });
        if (m.status !== "working") return;
        await new Promise((done) => setTimeout(done, 3000));
      }
    } catch (problem) {
      setNotice((problem as Error).message);
    }
  }

  // A search result opens the chat at that message.
  const jumped = useRef<number | null>(null), asked = useRef<number | null>(null);
  useEffect(() => {
    if (!data || !target || jumped.current === target) return;
    const spot = document.getElementById(`m${target}`);
    if (spot) { jumped.current = target; spot.scrollIntoView({ block: "center", behavior: "instant" }); }
    else if (asked.current !== target) { asked.current = target; older(target); }
  });

  const last = data?.messages.at(-1);
  const lastState = `${last?.id}:${last?.status}`;
  const opened = useRef(false);
  useEffect(() => {
    if (!last) return;
    const page = document.documentElement;
    const near = page.scrollHeight - window.innerHeight - window.scrollY < 600;
    // Stay put while someone reads older messages.
    if (opened.current ? near || last.mine : !target) end.current?.scrollIntoView({ block: "end" });
    opened.current = true;
  }, [lastState]);

  async function send(request: () => Promise<{ messages: Message[] }>) {
    setSending(true);
    setNotice("");
    try {
      const { messages } = await request();
      setData((old) => old && { ...old, messages });
      return true;
    } catch (problem) {
      setNotice((problem as Error).message);
      return false;
    } finally {
      setSending(false);
    }
  }

  const sendUrl = `${url}?language=${language}`;

  async function pick(next: Language) {
    const before = picked;
    setPicked(next);
    setNotice("");
    try {
      await api(url, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ language: next }) });
    } catch (problem) {
      setPicked(before);
      setNotice((problem as Error).message);
    }
  }

  const recorder = useRecorder(
    (note) => send(() => api(sendUrl, { method: "POST", headers: { "content-type": note.type.split(";")[0] }, body: note })),
    setNotice,
  );

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending || !text.trim()) return;
    const draft = text;
    setText("");
    field.current?.focus();
    if (!(await send(() => postJson(sendUrl, { text: draft })))) setText(draft);
  }

  function greet(greeting: Greeting) {
    setMenu(false);
    send(() => postJson(sendUrl, { greeting }));
  }

  function play(id: number, side: Side) {
    const audio = player.current!;
    const key = `${id}:${side}`;
    if (playing === key) return audio.pause();
    audio.src = `/api/audio/${id}?side=${side}`;
    document.documentElement.style.removeProperty("--played");
    setNotice("");
    setPlaying(key); // at once, so a second tap while it loads stops it
    audio.play().catch((problem) => {
      if (problem.name === "AbortError") return; // stopped, or another note was tapped
      setPlaying((now) => (now === key ? "" : now));
      setNotice("Could not play this note. Tap to try again.");
    });
  }

  const playButton = (id: number, side: Side, label: string) => {
    const on = playing === `${id}:${side}`;
    return (
      <button className={on ? "play on" : "play"} onClick={() => play(id, side)}>
        <span className="disc">{on ? <Pause size={14} fill="currentColor" aria-hidden="true" /> : <Play size={14} fill="currentColor" aria-hidden="true" />}</span>
        {label}
        {on && <span className="bars" aria-hidden="true"><i /><i /><i /><i /><i /></span>}
      </button>
    );
  };

  const name = LANGUAGES[language].name;
  const yours = home.data?.languages ?? [main];
  const others = (Object.keys(LANGUAGES) as Language[]).filter((code) => !yours.includes(code));
  return (
    <>
      <header className="bar chat">
        <Link className="icon" href="/chats" aria-label="Back to chats"><ChevronLeft size={26} strokeWidth={1.8} /></Link>
        {data && <><Avatar size="small" username={data.peer.username} photo={data.peer.photo} /><div className="who"><h1><Link href={`/people/${data.peer.username}`}>{data.peer.name}</Link></h1><p>Speaks {LANGUAGES[data.peer.language].name}</p></div>
          <label className="mine-lang">
            <span className="sr">Your language in this chat</span>
            <select value={language} disabled={recorder.active || sending} onChange={(e) => pick(e.target.value as Language)}>
              <optgroup label="Languages you speak">{yours.map(option)}</optgroup>
              {others.length > 0 && <optgroup label="More languages">{others.map(option)}</optgroup>}
            </select>
            <span aria-hidden="true">{name}<ChevronDown size={16} strokeWidth={2.2} /></span>
          </label></>}
      </header>
      <main className="thread">
        {!data && error && <p role="alert">{error}</p>}
        {data?.messages.length === 0 && <p className="soft center">Say good morning. {data.peer.name} will hear it in {LANGUAGES[data.peer.language].name}.</p>}
        {(more ?? data?.messages.length === 100) && <button className="button small line earlier" disabled={fetching} onClick={() => older()}>{fetching ? "Loading" : "Show earlier messages"}</button>}
        {list.map((m, i) => {
          const before = list[i - 1];
          const after = list[i + 1];
          const stamp = !before || Date.parse(m.at) - Date.parse(before.at) > HOUR;
          // The last bubble of a run from one person gets the tail.
          const tail = !after || after.mine !== m.mine || Date.parse(after.at) - Date.parse(m.at) > HOUR;
          const fresh = !seen.current?.has(m.id);
          if (m.status === "working") waited.current.add(m.id);
          const arrived = waited.current.has(m.id);
          // Your half on top, theirs below.
          const mineFirst = m.mine || !m.translated;
          const same = m.language === m.toLanguage;
          const top = { text: mineFirst ? m.original : m.translated!, language: mineFirst ? m.language : m.toLanguage, side: (mineFirst ? "original" : "translated") as Side };
          const bottom = { text: mineFirst ? m.translated : m.original, language: mineFirst ? m.toLanguage : m.language, side: (mineFirst ? "translated" : "original") as Side };
          const hasAudio = (side: Side) => (side === "original" ? m.voice : m.status === "ready");
          return (
            <Fragment key={m.id}>
              {stamp && <Stamp at={m.at} />}
              <article id={`m${m.id}`} className={["bubble", m.mine && "mine", tail && "tail", fresh && "pop", m.id === target && "found"].filter(Boolean).join(" ")}>
                <div>
                  <p lang={top.language}>{top.text}</p>
                  {hasAudio(top.side) && playButton(m.id, top.side, `Play in ${LANGUAGES[top.language].name}`)}
                </div>
                {!same && (
                  <div className="other">
                    {bottom.text ? (
                      <div className={arrived ? "reveal" : undefined}>
                        <p lang={bottom.language}>{bottom.text}</p>
                        {hasAudio(bottom.side) && playButton(m.id, bottom.side, `Play in ${LANGUAGES[bottom.language].name}`)}
                      </div>
                    ) : m.status === "failed" ? (
                      <button className="play" onClick={() => retry(m.id)}>Not translated. Try again</button>
                    ) : (
                      <Dots label={`Translating to ${LANGUAGES[m.toLanguage].name}`} />
                    )}
                  </div>
                )}
              </article>
            </Fragment>
          );
        })}
        {sending && <div className="bubble mine tail pop pending"><Dots label="Sending" /></div>}
        <div ref={end} className="end" />
      </main>

      {menu && <button className="scrim" aria-label="Close quick messages" onClick={() => setMenu(false)} />}
      <div className="composer">
        {notice && <p role="alert" className="notice">{notice}</p>}
        {menu && (
          <div className="quick glass" role="menu" aria-label="Quick messages" onKeyDown={(e) => e.key === "Escape" && setMenu(false)}>
            {Object.entries(GREETINGS).map(([id, label], i) => (
              <button key={id} role="menuitem" autoFocus={i === 0} style={{ animationDelay: `${i * 35}ms` }} onClick={() => greet(id as Greeting)}>{label}</button>
            ))}
          </div>
        )}
        {recorder.active ? <Recorder {...recorder} /> : (
          <form className="dock" onSubmit={submit}>
            <button type="button" className={menu ? "plus glass open" : "plus glass"} aria-label="Quick messages" aria-expanded={menu} disabled={!data || sending} onClick={() => setMenu(!menu)}>
              <Plus size={26} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <div className="pill glass">
              <input ref={field} aria-label="Message" value={text} maxLength={500} enterKeyHint="send" onFocus={() => setMenu(false)} onChange={(e) => setText(e.target.value)} placeholder={`Message in ${name}`} />
              {text.trim()
                ? <button key="send" className="send" aria-label="Send" disabled={sending}><ArrowUp size={22} strokeWidth={2.4} /></button>
                : <button key="mic" type="button" className="mic" aria-label={`Record in ${name}`} disabled={!data || sending} onClick={() => { setMenu(false); recorder.start(); }}><Mic size={24} strokeWidth={1.8} /></button>}
            </div>
          </form>
        )}
      </div>
      <audio
        ref={player}
        onPause={() => setPlaying("")}
        onEnded={() => setPlaying("")}
        onTimeUpdate={(e) => {
          const { currentTime, duration } = e.currentTarget;
          if (Number.isFinite(duration) && duration) document.documentElement.style.setProperty("--played", String(currentTime / duration));
        }}
      />
    </>
  );
}
