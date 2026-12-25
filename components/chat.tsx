"use client";
import { ChevronLeft, Mic, Pause, Play, SendHorizontal, Square } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { api, postJson } from "../lib/api.ts";
import type { Message, Person } from "../lib/chat.ts";
import { LANGUAGES, type Language } from "../lib/languages.ts";
import { usePoll } from "../lib/use-poll.ts";
import { Avatar } from "./ui.tsx";

type Chat = { peer: Person; messages: Message[] };

export function ChatView({ username, language }: { username: string; language: Language }) {
  const url = `/api/chat/${encodeURIComponent(username)}`;
  const { data, setData, error } = usePoll<Chat>(url, 3);
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");
  const [state, setState] = useState<"idle" | "recording" | "sending">("idle");
  const [playing, setPlaying] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const player = useRef<HTMLAudioElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const last = data?.messages.at(-1);
  const lastState = `${last?.id}:${last?.status}`;

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [lastState]);
  useEffect(() => () => {
    const active = recorder.current;
    if (!active) return;
    active.onstop = null;
    active.stream.getTracks().forEach((track) => track.stop());
  }, []);

  async function send(request: () => Promise<{ messages: Message[] }>) {
    setState("sending");
    setNotice("");
    try {
      const { messages } = await request();
      setData((old) => old && { ...old, messages });
      return true;
    } catch (problem) {
      setNotice((problem as Error).message);
      return false;
    } finally {
      setState("idle");
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (state === "idle" && text.trim() && (await send(() => postJson(url, { text })))) setText("");
  }

  async function record() {
    if (recorder.current) return recorder.current.stop();
    setNotice("");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      return setNotice("Allow microphone access, then tap again.");
    }
    const chunks: Blob[] = [];
    const active = new MediaRecorder(stream, { audioBitsPerSecond: 64000 });
    const limit = setTimeout(() => active.stop(), 29000);
    active.ondataavailable = (event) => chunks.push(event.data);
    active.onstop = () => {
      clearTimeout(limit);
      stream.getTracks().forEach((track) => track.stop());
      recorder.current = null;
      const body = new Blob(chunks, { type: active.mimeType });
      send(() => api(url, { method: "POST", headers: { "content-type": active.mimeType.split(";")[0] }, body }));
    };
    active.start();
    recorder.current = active;
    setState("recording");
  }

  function play(id: number, side: "original" | "translated") {
    const audio = player.current!;
    const key = `${id}:${side}`;
    if (playing === key) return audio.pause();
    audio.src = `/api/audio/${id}?side=${side}`;
    audio.play().then(() => setPlaying(key)).catch(() => setNotice("Could not play this note."));
  }

  const PlayButton = ({ id, side, children }: { id: number; side: "original" | "translated"; children: string }) => (
    <button className="play" onClick={() => play(id, side)}>
      {playing === `${id}:${side}` ? <Pause size={18} fill="currentColor" aria-hidden="true" /> : <Play size={18} fill="currentColor" aria-hidden="true" />}
      {children}
    </button>
  );

  const name = LANGUAGES[language].name;
  return (
    <>
      <header className="bar chat">
        <Link className="icon" href="/chats" aria-label="Back to chats"><ChevronLeft size={26} strokeWidth={1.8} /></Link>
        {data && <><Avatar small language={data.peer.language} /><div className="who"><h1>{data.peer.name}</h1><p>Speaks {LANGUAGES[data.peer.language].name}</p></div></>}
      </header>
      <main className="thread">
        {!data && error && <p role="alert">{error}</p>}
        {data?.messages.length === 0 && <p className="soft center">Say good morning. {data.peer.name} will hear it in {LANGUAGES[data.peer.language].name}.</p>}
        {data?.messages.map((m) => {
          // Your half on top, theirs below.
          const mineFirst = m.mine || !m.translated;
          const same = m.language === m.toLanguage;
          const top = { text: mineFirst ? m.original : m.translated!, language: mineFirst ? m.language : m.toLanguage, side: mineFirst ? "original" as const : "translated" as const };
          const bottom = { text: mineFirst ? m.translated : m.original, language: mineFirst ? m.toLanguage : m.language, side: mineFirst ? "translated" as const : "original" as const };
          const hasAudio = (side: string) => (side === "original" ? m.voice : m.status === "ready");
          return (
            <article key={m.id} className={m.mine ? "bubble mine" : "bubble"}>
              <div>
                <p lang={top.language}>{top.text}</p>
                {hasAudio(top.side) && <PlayButton id={m.id} side={top.side}>{`Play in ${LANGUAGES[top.language].name}`}</PlayButton>}
              </div>
              {!same && (
                <div className="other">
                  {bottom.text ? <p lang={bottom.language}>{bottom.text}</p>
                    : m.status === "failed" ? <button className="play" onClick={() => api(`/api/messages/${m.id}/retry`, { method: "POST" }).catch((e) => setNotice(e.message))}>Not translated. Try again</button>
                    : <p>Translating to {LANGUAGES[m.toLanguage].name}…</p>}
                  {bottom.text && hasAudio(bottom.side) && <PlayButton id={m.id} side={bottom.side}>{`Play in ${LANGUAGES[bottom.language].name}`}</PlayButton>}
                </div>
              )}
            </article>
          );
        })}
        <div ref={end} className="end" />
      </main>
      <div className="composer">
        {notice && <p role="alert" className="notice">{notice}</p>}
        <form className="dock glass" onSubmit={submit}>
          {state === "recording"
            ? <span className="status" role="status">Listening. Tap to send.</span>
            : <input aria-label="Message" value={text} maxLength={500} disabled={state === "sending"} onChange={(e) => setText(e.target.value)} placeholder={state === "sending" ? "Sending…" : `Message in ${name}`} />}
          {text.trim() && state !== "recording"
            ? <button className="round" aria-label="Send" disabled={state === "sending"}><SendHorizontal size={22} strokeWidth={1.8} /></button>
            : <button type="button" className={state === "recording" ? "round live" : "round"} aria-label={state === "recording" ? "Stop and send" : `Record in ${name}`} disabled={state === "sending" || !data} onClick={record}>
                {state === "recording" ? <Square size={18} fill="currentColor" /> : <Mic size={24} strokeWidth={1.8} />}
              </button>}
        </form>
      </div>
      <audio ref={player} onPause={() => setPlaying("")} onEnded={() => setPlaying("")} />
    </>
  );
}
